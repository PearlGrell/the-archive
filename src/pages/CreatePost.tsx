import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ImagePlus, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

interface InlineImage {
  id: string;
  url: string;
  caption: string;
}

const CreatePost = () => {
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [inlineImages, setInlineImages] = useState<InlineImage[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageId = `img-${Date.now()}`;
        const newImage: InlineImage = {
          id: imageId,
          url: reader.result as string,
          caption: "",
        };
        setInlineImages([...inlineImages, newImage]);
        
        // Insert image placeholder at cursor position
        const textarea = textareaRef.current;
        if (textarea) {
          const start = textarea.selectionStart;
          const end = textarea.selectionEnd;
          const placeholder = `\n\n[IMAGE:${imageId}]\n\n`;
          const newContent = content.substring(0, start) + placeholder + content.substring(end);
          setContent(newContent);
        } else {
          setContent(content + `\n\n[IMAGE:${imageId}]\n\n`);
        }
      };
      reader.readAsDataURL(file);
    }
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const updateCaption = (id: string, caption: string) => {
    setInlineImages(inlineImages.map(img => 
      img.id === id ? { ...img, caption } : img
    ));
  };

  const removeImage = (id: string) => {
    setInlineImages(inlineImages.filter(img => img.id !== id));
    setContent(content.replace(new RegExp(`\\n*\\[IMAGE:${id}\\]\\n*`, 'g'), '\n\n'));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log({ title, excerpt, content, inlineImages });
    alert("Post saved! (Backend required for persistence)");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1 pt-32 pb-20">
        <div className="container mx-auto px-6 max-w-3xl">
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors duration-500 mb-12"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Essays
          </Link>

          <div className="animate-fade-in" style={{ animationFillMode: 'backwards' }}>
            <h1 className="font-display text-4xl md:text-5xl text-foreground mb-4 tracking-tight">
              New Essay
            </h1>
            <p className="text-muted-foreground text-lg mb-12">
              Craft your thoughts into words.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-10 animate-fade-in-up" style={{ animationDelay: '0.2s', animationFillMode: 'backwards' }}>
            {/* Title */}
            <div className="space-y-4">
              <Label htmlFor="title" className="text-foreground/80 text-sm tracking-wide uppercase">
                Title
              </Label>
              <Input
                id="title"
                type="text"
                placeholder="The Weight of Empty Rooms"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-card/50 border-border/30 text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-primary/20 h-14 text-xl font-display"
              />
            </div>

            {/* Excerpt */}
            <div className="space-y-4">
              <Label htmlFor="excerpt" className="text-foreground/80 text-sm tracking-wide uppercase">
                Excerpt
              </Label>
              <Textarea
                id="excerpt"
                placeholder="A brief summary that captures the essence of your essay..."
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="bg-card/50 border-border/30 text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-primary/20 min-h-[100px] text-base leading-relaxed resize-none"
              />
            </div>

            {/* Content with Image Insert */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="content" className="text-foreground/80 text-sm tracking-wide uppercase">
                  Content
                </Label>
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
                  >
                    <ImagePlus className="w-4 h-4" />
                    Insert Image
                  </Button>
                </div>
              </div>
              <p className="text-muted-foreground/70 text-sm -mt-2 mb-3">
                Supports Markdown: **bold**, *italic*, ## headings, &gt; quotes, - lists
              </p>
              <Textarea
                ref={textareaRef}
                id="content"
                placeholder={`## Opening Thoughts

There is a particular silence that inhabits abandoned spaces—not the absence of sound, but a presence unto itself.

> "The rooms remember what we have forgotten."

These walls have witnessed countless moments...

---

## The Weight of Memory

**Loss** manifests differently in each corner. *Time* has a texture here, almost tangible.`}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="bg-card/50 border-border/30 text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-primary/20 min-h-[400px] text-base leading-relaxed font-serif resize-none"
              />
            </div>

            {/* Inline Images Preview & Captions */}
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
                          src={img.url} 
                          alt={img.caption || "Embedded image"} 
                          className="w-full h-full object-cover filter grayscale-[30%]"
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

            {/* Formatting Tips */}
            <div className="border border-border/20 rounded-sm p-6 bg-card/20">
              <h3 className="text-foreground/80 text-sm tracking-wide uppercase mb-4">Formatting Guide</h3>
              <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                <div><code className="text-primary/70">## Heading</code> → Section title</div>
                <div><code className="text-primary/70">**text**</code> → <strong>Bold</strong></div>
                <div><code className="text-primary/70">*text*</code> → <em>Italic</em></div>
                <div><code className="text-primary/70">&gt; quote</code> → Block quote</div>
                <div><code className="text-primary/70">- item</code> → List item</div>
                <div><code className="text-primary/70">---</code> → Divider</div>
              </div>
              <p className="text-muted-foreground/60 text-xs mt-4">
                Images are inserted as [IMAGE:id] placeholders and will render inline with your text.
              </p>
            </div>

            {/* Submit */}
            <div className="flex items-center gap-4 pt-6">
              <Button
                type="submit"
                className="bg-foreground text-background hover:bg-foreground/90 px-8 py-6 text-sm tracking-wide transition-all duration-500"
              >
                <Upload className="w-4 h-4 mr-2" />
                Publish Essay
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="text-muted-foreground hover:text-foreground px-6 py-6"
              >
                Save as Draft
              </Button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CreatePost;
