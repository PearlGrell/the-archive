import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { appName } from "@/constants";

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
              <em>{appName}</em> is a space for essays, poetry, prose, and reflections on memory, silence, and the weight of empty rooms. The writing here moves slowly, deliberately—concerned with what lingers after noise fades.
            </p>

            <p>
              This archive gathers fragments: observations on abandoned spaces, the texture of solitude, cities after dark, and the particular quality of light through dust-covered windows. Each piece is a careful excavation of moments that resist hurry.
            </p>

            <hr />

            <p>
              Posts arrive when they're ready. Some emerge fully formed in an afternoon; others take months of patient revision. Essays sit alongside poetry. Articles blend with prose. The form follows what the thought demands.
            </p>

            <p>
              You can create drafts, edit them at your pace, and publish when the words feel right. Paste images directly into your writing. Format poetry to preserve its breath. Let the content shape itself naturally.
            </p>

            <p>
              This isn't about metrics or engagement. There's no rush, no pressure to perform. It's a quiet corner of the internet where writing can breathe, where reading feels less like consumption and more like companionship.
            </p>

            <p>
              Thank you for being here. For slowing down. For reading in the margins.
            </p>

            <p>
              Personal updates appear on {' '}
              <a href="https://instagram.com/aryan_.__" target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
              . Writing lives at {' '}
              <a href="https://instagram.com/almas._.poetica" target="_blank" rel="noopener noreferrer">
                Almas Poetica
              </a>.
            </p>

          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default About;
