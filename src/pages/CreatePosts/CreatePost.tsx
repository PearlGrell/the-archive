import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, ImagePlus, Upload, X, Loader2, Link2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { TypographicInline } from "@/components/blog/TypographicInline";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Content from "@/components/blog/Content";
import parser, { getEstimatedReadingTime } from "@/helpers/parser";
import { Block } from "@/types";
import api from "@/helpers/api_client";
import { get } from "http";
import { useToast } from "@/hooks/use-toast";
import useUserStore from "@/stores/user.store";

interface InlineImage {
  id: string;
  file?: File;
  previewUrl: string;
  caption: string;
}

interface InlineLink {
  id: string;
  url: string;
  text: string;
}

const postSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title too long"),
  excerpt: z.string().min(1, "Excerpt is required").max(500, "Excerpt too long"),
  content: z.string().min(1, "Content is required"),
  type: z.string().min(1, "Select a type"),
});

type PostFormData = z.infer<typeof postSchema>;

const POST_TYPES = [
  { id: "essay", label: "Essay" },
  { id: "article", label: "Article" },
  { id: "poetry", label: "Poetry" },
  { id: "prose", label: "Prose" },
] as const;

const CreatePost = () => {
  const [inlineImages, setInlineImages] = useState<InlineImage[]>([]);
  const [inlineLinks, setInlineLinks] = useState<InlineLink[]>([]);
  const [showLinkForm, setShowLinkForm] = useState(false);
  const [linkForm, setLinkForm] = useState({ url: "", text: "" });
  const [preview, setPreview] = useState<{ block: Block[]; open: boolean }>({ block: [], open: false });
  const [isPublishing, setIsPublishing] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  const form = useForm<PostFormData>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: "",
      excerpt: "",
      content: "",
      type: "",
    },
  });

  const titleValue = form.watch("title");
  const excerptValue = form.watch("excerpt");
  const contentValue = form.watch("content");
  const typeValue = form.watch("type");
  const { user } = useUserStore();

  const handleLinkInsertion = useCallback(() => {
    setShowLinkForm(true);
    setLinkForm({ url: "", text: "" });
  }, []);

  const handleInsertTypographic = useCallback(({ text, cursorOffset = 0 }: { text: string; cursorOffset?: number }) => {
    const textarea = textareaRef.current;
    const currentContent = form.getValues("content");
    if (textarea) {
      const { selectionStart, selectionEnd } = textarea;
      const newContent = currentContent.substring(0, selectionStart) + text + currentContent.substring(selectionEnd);
      form.setValue("content", newContent, { shouldValidate: false });
      const newPos = selectionStart + text.length - cursorOffset;
      setTimeout(() => {
        textarea.focus();
        textarea.selectionStart = textarea.selectionEnd = newPos;
      }, 0);
    } else {
      form.setValue("content", currentContent + text, { shouldValidate: false });
    }
  }, [form]);

  const addLink = useCallback(() => {
    if (!linkForm.url || !linkForm.text) {
      toast({
        title: "Missing Information",
        description: "Please provide both URL and link text.",
        variant: "destructive",
      });
      return;
    }

    const id = `link-${Date.now()}`;
    setInlineLinks((prev) => [...prev, { id, url: linkForm.url, text: linkForm.text }]);

    const placeholder = `[LINK|||${linkForm.url}|||${linkForm.text}]`;
    const textarea = textareaRef.current;
    const currentContent = form.getValues("content");

    if (textarea) {
      const { selectionStart, selectionEnd } = textarea;
      const newContent = currentContent.substring(0, selectionStart) + placeholder + currentContent.substring(selectionEnd);
      form.setValue("content", newContent, { shouldValidate: true });
    } else {
      form.setValue("content", currentContent + placeholder, { shouldValidate: true });
    }

    setShowLinkForm(false);
    setLinkForm({ url: "", text: "" });
  }, [linkForm, form, toast]);

  const updateLink = useCallback((id: string, url: string, text: string) => {
    setInlineLinks((prev) => prev.map((link) => (link.id === id ? { ...link, url, text } : link)));
    
    const currentContent = form.getValues("content");
    const link = inlineLinks.find(l => l.id === id);
    if (!link) return;

    const oldPattern = `[LINK|||${link.url}|||${link.text}]`;
    const newPattern = `[LINK|||${url}|||${text}]`;
    const updatedContent = currentContent.replace(oldPattern, newPattern);
    form.setValue("content", updatedContent, { shouldValidate: true });
  }, [form, inlineLinks]);

  const removeLink = useCallback((id: string) => {
    const link = inlineLinks.find((l) => l.id === id);
    if (!link) return;

    setInlineLinks((prev) => prev.filter((l) => l.id !== id));

    const currentContent = form.getValues("content");
    const pattern = `[LINK|||${link.url}|||${link.text}]`;
    const updatedContent = currentContent.replace(pattern, "");
    form.setValue("content", updatedContent, { shouldValidate: true });
  }, [form, inlineLinks]);

  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast(
        {
          title: "Invalid File Type",
          description: "Please upload a valid image file.",
          variant: "destructive",
        }
      );
      return;
    }

    const id = `img-${Date.now()}.${file.name.split('.').pop()}`;
    const previewUrl = URL.createObjectURL(file);

    setInlineImages((prev) => [...prev, { id, file, previewUrl, caption: "" }]);

    const placeholder = `\n[IMAGE|||${id}||||||${file.name}]\n`;
    const textarea = textareaRef.current;
    const currentContent = form.getValues("content");

    if (textarea) {
      const { selectionStart, selectionEnd } = textarea;
      const newContent = currentContent.substring(0, selectionStart) + placeholder + currentContent.substring(selectionEnd);
      form.setValue("content", newContent, { shouldValidate: true });
    } else {
      form.setValue("content", currentContent + placeholder, { shouldValidate: true });
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [form, toast]);

  const handlePaste = useCallback((e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.startsWith("image/")) {
        e.preventDefault();
        
        const file = item.getAsFile();
        if (!file) continue;

        const id = `img-${Date.now()}.${file.name.split('.').pop()}`;
        const previewUrl = URL.createObjectURL(file);

        setInlineImages((prev) => [...prev, { id, file, previewUrl, caption: "" }]);

        const placeholder = `\n[IMAGE|||${id}||||||${file.name}]\n`;
        const textarea = textareaRef.current;
        const currentContent = form.getValues("content");

        if (textarea) {
          const { selectionStart, selectionEnd } = textarea;
          const newContent = currentContent.substring(0, selectionStart) + placeholder + currentContent.substring(selectionEnd);
          form.setValue("content", newContent, { shouldValidate: true });
          
          setTimeout(() => {
            textarea.selectionStart = textarea.selectionEnd = selectionStart + placeholder.length;
            textarea.focus();
          }, 0);
        } else {
          form.setValue("content", currentContent + placeholder, { shouldValidate: true });
        }

        toast({
          title: "Image Pasted",
          description: "Image has been inserted into your content.",
        });

        break;
      }
    }
  }, [form, toast]);

  const updateCaption = useCallback((id: string, caption: string) => {
    setInlineImages((prev) => prev.map((img) => (img.id === id ? { ...img, caption } : img)));
    const currentContent = form.getValues("content");
    const escapedId = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const updatedContent = currentContent.replace(
      new RegExp(`\\[IMAGE\\|\\|\\|${escapedId}\\|\\|\\|(.*?)\\|\\|\\|([^\\]]+)\\]`, "g"),
      `[IMAGE|||${id}|||${caption}|||$2]`
    );
    form.setValue("content", updatedContent, { shouldValidate: true });
  }, [form]);

  const removeImage = useCallback((id: string) => {
    setInlineImages((prev) => {
      const img = prev.find((i) => i.id === id);
      if (img?.previewUrl) URL.revokeObjectURL(img.previewUrl);
      return prev.filter((img) => img.id !== id);
    });

    const currentContent = form.getValues("content");
    const updatedContent = currentContent.replace(new RegExp(`\\[IMAGE\\|\\|\\|${id}\\|\\|\\|[^\\]]*\\]\\n?`, "g"), "");
    form.setValue("content", updatedContent, { shouldValidate: true });
  }, [form]);

  const togglePreview = useCallback(() => {
    if (!preview.open) {
      const parsedBlocks = parser(contentValue, user?.id || 1);
      const blocks = parsedBlocks.map((block) => {
        if (block.type === "image") {
          const filename = block.src.split("/").pop();
          const id = filename;
          const local = inlineImages.find((img) => img.id === id);
          if (local) {
            return { ...block, src: local.previewUrl };
          }
        }
        return block;
      });

      setPreview({ block: blocks, open: true });
    } else {
      setPreview((prev) => ({ ...prev, open: false }));
    }
  }, [contentValue, preview.open, inlineImages, user?.id]);



  const uploadImagesToGithub = useCallback(async (): Promise<Map<string, string>> => {
    const urlMap = new Map<string, string>();
    const uploadedImageIds: string[] = [];

    try {
      await Promise.all(
        inlineImages.map(async (img) => {
          try {
            const formData = new FormData();
            formData.append("image", img.file);

            const response = await api.post(`/uploads/images/${img.id}`, formData, {
              headers: { "Content-Type": "multipart/form-data" },
            });

            urlMap.set(img.id, response.data.src);
            uploadedImageIds.push(img.id);
          } catch (error) {
            toast({
              title: "Image Upload Failed",
              description: `Failed to upload image ${img.file.name}`,
              variant: "destructive",
            });
            throw error;
          }
        })
      );

      return urlMap;
    } catch (error) {
      await Promise.all(
        uploadedImageIds.map(async (imageId) => {
          try {
            await api.delete(`/uploads/images/${imageId}`);
          } catch (cleanupError) {
            console.error(`Failed to cleanup image ${imageId}:`, cleanupError);
          }
        })
      );
      throw error;
    }
  }, [inlineImages, toast]);

  const [isSavingLocal, setIsSavingLocal] = useState(false);
  const [lastAutosaveAt, setLastAutosaveAt] = useState<number | null>(null);
  const LOCAL_DRAFTS_KEY = "the-quiet-archive.localDrafts";

  type LocalDraft = {
    id: string;
    title: string;
    excerpt: string;
    content: string;
    type: string;
    inlineImages: Array<{ id: string; name: string; caption: string; dataUrl: string }>;
    inlineLinks: InlineLink[];
    savedAt: number;
    isAutosave?: boolean;
  };

  const fileToDataUrl = useCallback((file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }, []);

  const saveLocalDraft = useCallback(async (opts?: { id?: string; autosave?: boolean }) => {
    const { id: providedId, autosave } = opts || {};
    if (autosave) setIsSavingLocal(true);
    try {
      const values = form.getValues();
      const imgs = await Promise.all(inlineImages.map(async (img) => {
        let dataUrl = "";
        if (img.file) {
          dataUrl = await fileToDataUrl(img.file);
        } else if (img.previewUrl) {
          try {
            const resp = await fetch(img.previewUrl);
            const blob = await resp.blob();
            dataUrl = await new Promise((resolve, reject) => {
              const r = new FileReader();
              r.onload = () => resolve(r.result as string);
              r.onerror = reject;
              r.readAsDataURL(blob);
            });
          } catch (e) {
            dataUrl = img.previewUrl;
          }
        }
        return { id: img.id, name: img.file?.name || "image", caption: img.caption, dataUrl };
      }));

      const draft: LocalDraft = {
        id: providedId || `local-${Date.now()}`,
        title: values.title,
        excerpt: values.excerpt,
        content: values.content,
        type: values.type,
        inlineImages: imgs,
        inlineLinks,
        savedAt: Date.now(),
        isAutosave: !!autosave,
      };

      const existing: LocalDraft[] = JSON.parse(localStorage.getItem(LOCAL_DRAFTS_KEY) || "[]");

      if (autosave) {
        const index = existing.findIndex((d) => d.isAutosave === true);
        if (index >= 0) existing[index] = draft;
        else existing.push(draft);
      } else {
        existing.push(draft);
      }

      localStorage.setItem(LOCAL_DRAFTS_KEY, JSON.stringify(existing));

      if (!autosave) {
        toast({
          title: "Draft saved locally",
          description: "You can load it later from the Me page.",
        });
      } else {
        setLastAutosaveAt(Date.now());
      }
      return draft.id;
    } catch (e) {
      console.error(e);
      if (!autosave) {
        toast({
          title: "Save failed",
          description: "Could not save draft locally.",
          variant: "destructive",
        });
      }
      throw e;
    } finally {
      if (autosave) setIsSavingLocal(false);
    }
  }, [form, inlineImages, inlineLinks, fileToDataUrl, toast]);

  const loadLocalDraftById = useCallback(async (id: string) => {
    const arr: LocalDraft[] = JSON.parse(localStorage.getItem(LOCAL_DRAFTS_KEY) || "[]");
    const found = arr.find((d) => d.id === id);
    if (!found) {
      toast({ title: "Not found", description: "Could not find that local draft.", variant: "destructive" });
      return;
    }

    try {
      const imgs = await Promise.all(found.inlineImages.map(async (img) => {
        try {
          const resp = await fetch(img.dataUrl);
          const blob = await resp.blob();
          const file = new File([blob], img.name, { type: blob.type });
          const previewUrl = URL.createObjectURL(file);
          return { id: img.id, file, previewUrl, caption: img.caption } as InlineImage;
        } catch (e) {
          return { id: img.id, previewUrl: img.dataUrl, caption: img.caption } as InlineImage;
        }
      }));

      setInlineImages(imgs);
      setInlineLinks(found.inlineLinks || []);
      form.setValue("title", found.title);
      form.setValue("excerpt", found.excerpt);
      form.setValue("content", found.content);
      form.setValue("type", found.type);
      toast({
        title: "Local draft loaded",
        description: `Loaded draft saved ${new Date(found.savedAt).toLocaleString()}`,
      });
    } catch (e) {
      console.error(e);
      toast({
        title: "Load failed",
        description: "Could not load the local draft.",
        variant: "destructive",
      });
    }
  }, [form, toast]);

  const loadLatestLocalDraft = useCallback(async () => {
    const arr: LocalDraft[] = JSON.parse(localStorage.getItem(LOCAL_DRAFTS_KEY) || "[]");
    if (!arr.length) {
      toast({
        title: "No local drafts",
        description: "No local drafts found.",
        variant: "destructive",
      });
      return;
    }
    const last = arr[arr.length - 1];
    await loadLocalDraftById(last.id);
  }, [toast, loadLocalDraftById]);

  const autosaveTimerRef = useRef<number | null>(null);
  useEffect(() => {
    if (isPublishing || isSavingDraft) return;

    if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);
    autosaveTimerRef.current = window.setTimeout(() => {
      saveLocalDraft({ autosave: true }).catch(() => {});
    }, 2000);

    return () => {
      if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);
    };
  }, [titleValue, excerptValue, contentValue, typeValue, inlineImages, inlineLinks, isPublishing, isSavingDraft, saveLocalDraft]);

  const location = useLocation();
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const localDraftId = params.get("localDraft");
    if (localDraftId) {
      loadLocalDraftById(localDraftId);
    }
  }, [location.search, loadLocalDraftById]);

  useEffect(() => {
    const handler = () => {
      const arr: LocalDraft[] = JSON.parse(localStorage.getItem(LOCAL_DRAFTS_KEY) || "[]");
      const autos = arr.find(d => d.isAutosave === true);
      if (autos) setLastAutosaveAt(autos.savedAt);
    };

    handler();
    const iv = window.setInterval(handler, 3000);
    return () => window.clearInterval(iv);
  }, []);

  const onSubmit = useCallback(async (data: PostFormData, draft: boolean) => {
    if (draft) {
      setIsSavingDraft(true);
    } else {
      setIsPublishing(true);
    }

    let uploadedImageIds: string[] = [];

    try {
      await uploadImagesToGithub();
      uploadedImageIds = inlineImages.map(img => img.id);

      const finalContent = data.content;

      const readTime = getEstimatedReadingTime(finalContent);

      const payload = {
        title: data.title,
        excerpt: data.excerpt,
        content: parser(finalContent, user.id),
        type: data.type,
        readTime,
        draft,
      };

      const res = await api.post("/posts/", payload);
      if (res.status === 201) {
        if (draft) {
          toast({
            title: "Draft Saved",
            description: "Your post draft has been saved successfully.",
          });
          navigate("/me");
        } else {
          toast({
            title: "Post Created",
            description: "Your post has been created successfully.",
          });
          navigate(`/posts/${res.data.data.slug}`);
        }
      }
    } catch (error) {
      if (uploadedImageIds.length > 0) {
        await Promise.all(
          uploadedImageIds.map(async (imageId) => {
            try {
              await api.delete(`/uploads/images/${imageId}`);
            } catch (cleanupError) {
              console.error(`Failed to cleanup image ${imageId}:`, cleanupError);
            }
          })
        );
      }

      if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        const messages = Object.values(errors)
          .flat()
          .map((err) => typeof err === 'string' ? err : (err as { message?: string }).message || JSON.stringify(err))
          .join(", ");
        toast({
          title: "Submission Failed",
          description: messages,
          variant: "destructive",
        });
      }
      else {
        toast({
          title: "Submission Failed",
          description: error.response?.data?.message || "An error occurred while creating the post.",
          variant: "destructive",
        });
      }
      console.error(error);
    } finally {
      if (draft) {
        setIsSavingDraft(false);
      } else {
        setIsPublishing(false);
      }
    }
  }, [uploadImagesToGithub, user.id, toast, navigate, inlineImages]);

  const renderContent = useMemo(() => {
    if (preview.open) {
      return (
        <div className="prose-dark max-w-none border border-border/30 rounded-sm p-8 bg-card/20">
          <Content blocks={preview.block} />
        </div>
      );
    }
    return null;
  }, [preview.open, preview.block]);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="flex-1 pt-32">
        <div className={`container mx-auto px-6 max-w-3xl mb-12 animate-fade-in-up`} style={{ animationFillMode: 'both' }}>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors duration-500 mb-12"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to posts
          </Link>

          <div className="animate-fade-in" style={{ animationFillMode: "backwards" }}>
            <h1 className="font-display text-4xl md:text-5xl text-foreground mb-4 tracking-tight">
              New Post
            </h1>
            <p className="text-muted-foreground text-lg mb-12">
              Craft your thoughts into words.
            </p>
          </div>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit((data => onSubmit(data, false)))}
              className="space-y-10 animate-fade-in-up"
              style={{ animationDelay: "0.2s", animationFillMode: "backwards" }}
            >
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground/80 text-sm tracking-wide uppercase">
                      Title
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="The Weight of Empty Rooms"
                        className="bg-card/50 border-border/30 text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-primary/20 h-14 text-xl font-display"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="excerpt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground/80 text-sm tracking-wide uppercase">
                      Excerpt
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="A brief summary that captures the essence of your post..."
                        className="bg-card/50 border-border/30 text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-primary/20 min-h-[100px] text-base leading-relaxed resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <div className="mb-4">
                      <FormLabel className="text-foreground/80 text-sm tracking-wide uppercase">
                        Type
                      </FormLabel>
                    </div>
                    <FormControl>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {POST_TYPES.map((type) => (
                          <div
                            key={type.id}
                            onClick={() => field.onChange(type.id)}
                            className={`flex items-center justify-center px-4 py-3 border rounded-sm cursor-pointer transition-all duration-300 ${field.value === type.id
                              ? "border-primary bg-primary/10 text-foreground"
                              : "border-border/50 hover:border-border text-muted-foreground hover:text-foreground"
                              }`}
                          >
                            <span className="text-sm">{type.label}</span>
                          </div>
                        ))}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel className="text-foreground/80 text-sm tracking-wide uppercase">
                        Content
                      </FormLabel>
                      <div className="flex items-center gap-4">
                        <div>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => fileInputRef.current?.click()}
                            className="text-muted-foreground hover:text-foreground gap-2"
                            aria-label="Insert Image"
                          >
                            <ImagePlus className="w-4 h-4" />
                            <p className="hidden sm:block">
                              Insert Image
                            </p>
                          </Button>
                        </div>
                        <div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleLinkInsertion}
                            className="text-muted-foreground hover:text-foreground gap-2"
                            aria-label="Insert Link"
                          >
                            <Link2 className="w-4 h-4" />
                            <p className="hidden sm:block">
                              Insert Link
                            </p>
                          </Button>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={togglePreview}
                          className="text-muted-foreground hover:text-foreground gap-2"
                        >
                          {preview.open ? "Edit" : "Preview"}
                        </Button>
                      </div>
                    </div>
                    <FormControl>
                      {preview.open ? (
                        renderContent
                      ) : (
                        <Textarea
                          ref={textareaRef}
                          placeholder={`## Opening Thoughts

There is a particular silence that inhabits abandoned spaces—not the absence of sound, but a presence unto itself.

> The rooms remember what we have forgotten.

These walls have witnessed countless moments...

---

## The Weight of Memory

**Loss** manifests differently in each corner. *Time* has a texture here, almost tangible.`}
                          className="bg-card/50 border-border/30 text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-primary/20 min-h-[400px] text-base leading-relaxed font-serif resize-none"
                          onPaste={handlePaste}
                          {...field}
                        />
                      )}
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {inlineImages.length > 0 && (
                <div className="space-y-6">
                  <Label className="text-foreground/80 text-sm tracking-wide uppercase">
                    Embedded Images
                  </Label>
                  <div className="space-y-6">
                    {inlineImages.map((img) => (
                      <div key={img.id} className="border border-border/30 rounded-sm overflow-hidden bg-card/20">
                        <div className="relative aspect-[16/9]">
                          <img
                            src={img.previewUrl}
                            alt={img.caption || "Embedded image"}
                            className="w-full h-full object-cover filter grayscale-[80%]"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(img.id)}
                            className="absolute top-3 right-3 bg-background/80 backdrop-blur-sm p-2 text-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors rounded-sm"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          <div className="absolute bottom-3 left-3 bg-background/80 backdrop-blur-sm px-3 py-1 text-xs text-muted-foreground font-mono">
                            {img.id}
                          </div>
                        </div>
                        <div className="p-4">
                          <Input
                            type="text"
                            placeholder="Add a caption for this image..."
                            value={img.caption}
                            onChange={(e) => updateCaption(img.id, e.target.value)}
                            className="bg-transparent border-border/30 text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 text-sm italic"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {showLinkForm && (
                <div className="space-y-4 border border-border/30 rounded-sm p-6 bg-card/20">
                  <div className="flex items-center justify-between">
                    <Label className="text-foreground/80 text-sm tracking-wide uppercase">
                      Insert Link
                    </Label>
                    <button
                      type="button"
                      onClick={() => setShowLinkForm(false)}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm text-muted-foreground mb-2">URL</Label>
                      <Input
                        type="url"
                        placeholder="https://example.com"
                        value={linkForm.url}
                        onChange={(e) => setLinkForm((prev) => ({ ...prev, url: e.target.value }))}
                        className="bg-card/50 border-border/30"
                      />
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground mb-2">Link Text</Label>
                      <Input
                        type="text"
                        placeholder="Click here"
                        value={linkForm.text}
                        onChange={(e) => setLinkForm((prev) => ({ ...prev, text: e.target.value }))}
                        className="bg-card/50 border-border/30"
                      />
                    </div>
                    <Button
                      type="button"
                      onClick={addLink}
                      className="w-full"
                    >
                      Add Link
                    </Button>
                  </div>
                </div>
              )}

              {inlineLinks.length > 0 && (
                <div className="space-y-4">
                  <Label className="text-foreground/80 text-sm tracking-wide uppercase">
                    Embedded Links
                  </Label>
                  <div className="space-y-3">
                    {inlineLinks.map((link) => (
                      <div key={link.id} className="border border-border/30 rounded-sm p-4 bg-card/20">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 space-y-3">
                            <div>
                              <Label className="text-xs text-muted-foreground mb-1">URL</Label>
                              <Input
                                type="url"
                                value={link.url}
                                onChange={(e) => updateLink(link.id, e.target.value, link.text)}
                                className="bg-transparent border-border/30 text-sm"
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-muted-foreground mb-1">Link Text</Label>
                              <Input
                                type="text"
                                value={link.text}
                                onChange={(e) => updateLink(link.id, link.url, e.target.value)}
                                className="bg-transparent border-border/30 text-sm"
                              />
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeLink(link.id)}
                            className="text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="border border-border/20 rounded-sm p-6 bg-card/20">
                <h3 className="text-foreground/80 text-sm tracking-wide uppercase mb-4">Formatting Guide</h3>
                <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground mb-4">
                  <div><code className="text-primary/70">## Heading</code> → Section title</div>
                  <div><code className="text-primary/70">**text**</code> → <strong>Bold</strong></div>
                  <div><code className="text-primary/70">*text*</code> → <em>Italic</em></div>
                  <div><code className="text-primary/70">_text_</code> → <u>Underline</u></div>
                  <div><code className="text-primary/70">&gt; quote</code> → Block quote</div>
                  <div><code className="text-primary/70">`code`</code> → Inline code</div>
                  <div><code className="text-primary/70">- item</code> → List item</div>
                  <div><code className="text-primary/70">---</code> → Divider</div>
                </div>
                <div className="space-y-2 text-muted-foreground/60 text-xs">
                  <p>
                    <strong className="text-muted-foreground">Paragraphs:</strong> Consecutive lines are grouped together. 
                    Leave a blank line between paragraphs.
                  </p>
                  <p>
                    <strong className="text-muted-foreground">Poetry:</strong> Short lines are automatically detected and 
                    line breaks are preserved. Use blank lines to separate stanzas.
                  </p>
                  <p>
                    <strong className="text-muted-foreground">Media:</strong> Images are inserted as [IMAGE|||id|||caption|||alt] placeholders. 
                    Links are inserted as [LINK|||url|||link text].
                  </p>
                </div>

                <div className="mt-4">
                  <TypographicInline onInsert={handleInsertTypographic} />
                </div>
              </div>

              <div className="flex items-center gap-4 pt-6">
                <Button
                  type="submit"
                  disabled={isPublishing || isSavingDraft}
                  className="bg-foreground text-background hover:bg-foreground/90 px-8 py-6 text-sm tracking-wide transition-all duration-500"
                >
                  {isPublishing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Publish
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={isPublishing || isSavingDraft}
                  className="text-muted-foreground hover:text-foreground px-6 py-6"
                  onClick={() => onSubmit(form.getValues(), true)}
                >
                  {isSavingDraft ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save as Draft"
                  )}
                </Button>

                <div className="ml-4 text-xs text-muted-foreground">
                  {lastAutosaveAt ? (
                    <span>Last saved locally: {new Date(lastAutosaveAt).toLocaleTimeString()}</span>
                  ) : (
                    <span>No autosave yet</span>
                  )}
                </div>
              </div>
            </form>
          </Form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CreatePost;
