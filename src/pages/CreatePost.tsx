import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Image, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const CreatePost = () => {
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [coverImage, setCoverImage] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // This would connect to a backend when enabled
    console.log({ title, excerpt, content, coverImage });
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
            {/* Cover Image Upload */}
            <div className="space-y-4">
              <Label className="text-foreground/80 text-sm tracking-wide uppercase">
                Cover Image
              </Label>
              <div className="relative">
                {coverImage ? (
                  <div className="relative aspect-[21/9] overflow-hidden rounded-sm border border-border/30">
                    <img 
                      src={coverImage} 
                      alt="Cover preview" 
                      className="w-full h-full object-cover filter grayscale-[30%]"
                    />
                    <button
                      type="button"
                      onClick={() => setCoverImage(null)}
                      className="absolute top-4 right-4 bg-background/80 backdrop-blur-sm px-3 py-1.5 text-sm text-foreground hover:bg-background transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center aspect-[21/9] border border-dashed border-border/50 rounded-sm cursor-pointer hover:border-border transition-colors duration-500 bg-card/30">
                    <Image className="w-10 h-10 text-muted-foreground/50 mb-3" />
                    <span className="text-muted-foreground text-sm">Click to upload cover image</span>
                    <span className="text-muted-foreground/50 text-xs mt-1">Recommended: cinematic, monochrome</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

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

            {/* Content */}
            <div className="space-y-4">
              <Label htmlFor="content" className="text-foreground/80 text-sm tracking-wide uppercase">
                Content
              </Label>
              <p className="text-muted-foreground/70 text-sm -mt-2 mb-3">
                Supports Markdown: **bold**, *italic*, ## headings, &gt; quotes, - lists
              </p>
              <Textarea
                id="content"
                placeholder={`## Opening Thoughts

There is a particular silence that inhabits abandoned spaces—not the absence of sound, but a presence unto itself.

> "The rooms remember what we have forgotten."

These walls have witnessed countless moments...

---

## The Weight of Memory

**Loss** manifests differently in each corner. *Time* has a texture here, almost tangible.

- First, the entrance hall
- Then, the study
- Finally, the room we dare not enter`}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="bg-card/50 border-border/30 text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-primary/20 min-h-[400px] text-base leading-relaxed font-serif resize-none"
              />
            </div>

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
