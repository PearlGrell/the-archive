import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-32 pb-16">
        <div className="container mx-auto px-6 max-w-3xl animate-fade-in-up" style={{ animationFillMode: 'both' }}>
          <h1 className="font-display text-4xl md:text-5xl text-foreground mb-8 leading-tight">
            About
          </h1>
          
          <div className="prose-dark">
            <p>
              <em>Marginalia</em> is a collection of essays, observations, and extended thoughts on the textures of daily life. The writing here concerns itself with slowness, solitude, cities, memory, and the quiet spaces between louder things.
            </p>
            
            <p>
              The name comes from marginalia—the notes, scribbles, and annotations left in the margins of books by their readers. These marks are both personal and permanent, traces of a mind engaging with another across time. This site aspires to something similar: to leave marks in the margins of experience.
            </p>

            <hr />

            <p>
              Essays appear when they are ready, which is to say irregularly. Some are short reflections that arrived complete; others are the result of months of circling a single thought.
            </p>

            <p>
              This is not a blog in the contemporary sense. There are no comments, no engagement metrics, no newsletter. Reading here should feel less like scrolling and more like settling into a chair by a window on a grey afternoon.
            </p>

            <p>
              Thank you for being here. For slowing down. For reading.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default About;
