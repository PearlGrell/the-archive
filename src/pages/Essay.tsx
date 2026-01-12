import { useParams, Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ArticleImage from "@/components/blog/ArticleImage";
import PullQuote from "@/components/blog/PullQuote";
import cityNightImage from "@/assets/article-city-night.jpg";
import solitudeImage from "@/assets/article-solitude.jpg";

const Essay = () => {
  const { slug } = useParams();

  // Sample essay content based on slug
  const getEssayContent = () => {
    switch (slug) {
      case "nocturnal-cities":
        return <NocturnalCitiesEssay />;
      case "the-weight-of-empty-rooms":
        return <EmptyRoomsEssay />;
      default:
        return <OnSlownessEssay />;
    }
  };

  const getEssayMeta = () => {
    switch (slug) {
      case "nocturnal-cities":
        return { title: "Nocturnal Cities", date: "November 2025", readTime: "12 min read" };
      case "the-weight-of-empty-rooms":
        return { title: "The Weight of Empty Rooms", date: "December 2025", readTime: "8 min read" };
      default:
        return { title: "On Slowness", date: "October 2025", readTime: "6 min read" };
    }
  };

  const meta = getEssayMeta();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <article className="pt-32 pb-16">
        <header className="container mx-auto px-6 max-w-3xl mb-12 animate-fade-in-up" style={{ animationFillMode: 'both' }}>
          <Link 
            to="/" 
            className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-500 inline-flex items-center gap-2 mb-8"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
            </svg>
            Back to essays
          </Link>
          
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
            <time>{meta.date}</time>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/50" />
            <span>{meta.readTime}</span>
          </div>
          
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-foreground leading-tight tracking-tight">
            {meta.title}
          </h1>
        </header>

        <div className="container mx-auto px-6 max-w-3xl animate-fade-in-up-slow" style={{ animationDelay: '0.2s', animationFillMode: 'both' }}>
          <div className="prose-dark">
            {getEssayContent()}
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
};

const NocturnalCitiesEssay = () => (
  <>
    <p>
      At three in the morning, cities reveal their true nature. The facades we construct for daylight hours dissolve into fog and streetlight, and something more honest emerges from the shadows.
    </p>
    
    <p>
      I have walked these streets at hours when time itself seems suspended—when the usual commerce of human interaction gives way to a more solitary dialogue between self and city. In these moments, the urban landscape transforms. Buildings cease to be mere containers of commerce and become monuments to something unspoken.
    </p>

    <ArticleImage 
      src={cityNightImage}
      alt="Foggy city street at night"
      caption="The city reveals itself differently after midnight—stripped of pretense, reduced to essentials."
    />

    <h2>The Hour Between</h2>
    
    <p>
      There exists an hour—somewhere between the last revelers stumbling home and the first workers beginning their commute—when the city belongs to no one. This is the hour I have come to cherish most deeply.
    </p>

    <p>
      The streetlights cast pools of amber onto wet pavement. The windows of apartments glow with the blue light of insomnia or early rising. The occasional car passes like a visitor from another dimension, its headlights sweeping across facades before disappearing around a corner.
    </p>

    <PullQuote>
      In the space between midnight and dawn, the city becomes a theater without actors—a stage waiting for a performance that never quite begins.
    </PullQuote>

    <p>
      What draws me to these nocturnal wanderings? Perhaps it is the rare gift of seeing a city <em>unperformed</em>. During daylight hours, every street corner is a stage, every pedestrian an actor playing their assigned role. But in the small hours, the costumes come off. The city exhales.
    </p>

    <h2>Strangers in the Dark</h2>

    <p>
      The few souls you encounter at this hour are different. There is an unspoken solidarity among those who walk while others sleep—a recognition that passes between strangers like a secret handshake. We are all here for our own reasons, and those reasons need not be explained.
    </p>

    <p>
      The night worker finishing her shift. The insomniac seeking exhaustion through motion. The heartbroken walking off what cannot be talked away. The philosopher searching for thoughts that only emerge in darkness. We pass each other like ships, offering nothing more than a slight nod—an acknowledgment of our shared strangeness.
    </p>

    <hr />

    <p>
      I return home as the first grey light begins to soften the eastern sky. The city is already stirring, preparing once again to don its daytime mask. But I carry with me the memory of what I witnessed in its absence—the city stripped bare, honest in its solitude.
    </p>

    <p>
      These are the hours that belong to no one, and therefore belong to everyone brave enough to claim them.
    </p>
  </>
);

const EmptyRoomsEssay = () => (
  <>
    <p>
      There is a particular silence that inhabits abandoned spaces—not the absence of sound, but a presence unto itself. These rooms remember what we have forgotten. They hold the imprint of lives no longer lived, conversations no longer spoken.
    </p>
    
    <p>
      I have developed the habit of seeking out such places. Abandoned houses at the edge of towns. Empty apartments awaiting new tenants. Museums after closing time. Each carries its own quality of silence, its own weight of memory.
    </p>

    <ArticleImage 
      src={solitudeImage}
      alt="Empty room with window light"
      caption="Light enters differently in rooms where no one is watching."
      fullWidth
    />

    <h2>What Remains</h2>

    <p>
      When we leave a place, we imagine we take everything with us. But this is never true. Something always remains—some residue of occupation that cannot be packed into boxes or erased by new paint.
    </p>

    <p>
      Stand in any empty room and you will feel it: the accumulated weight of all the hours spent within those walls. Every argument and reconciliation. Every solitary meal. Every moment of joy or despair that played out in this precise volume of space.
    </p>

    <PullQuote>
      We are not meant to occupy space without marking it—and we are not meant to leave without being marked in return.
    </PullQuote>

    <p>
      The Japanese have a word for this: <em>mono no aware</em>—the pathos of things. It speaks to the bittersweet awareness of impermanence, the gentle sadness of knowing that all things pass. Empty rooms are perhaps the purest expression of this concept.
    </p>

    <h2>The Furniture of Absence</h2>

    <p>
      Even emptied of physical objects, rooms retain a kind of phantom furniture. Rectangular patches on walls where paintings once hung. Worn paths in wooden floors tracing years of daily movement. The subtle indentations in carpet where heavy furniture once stood.
    </p>

    <p>
      These traces tell stories that the rooms themselves cannot speak. They are the fingerprints of habitation, evidence that someone <strong>was here</strong>, that this space once mattered to someone.
    </p>

    <hr />

    <p>
      I stand in these empty rooms and try to imagine the lives that filled them. The morning light through that window fell on someone's face. The view from that corner was someone's daily comfort. The proportions of this space once felt like home.
    </p>

    <p>
      And I wonder: when I leave my own rooms for the last time, what silence will remain?
    </p>
  </>
);

const OnSlownessEssay = () => (
  <>
    <p>
      We have lost the art of lingering. Everything demands speed, efficiency, the shortest path between two points. But what lives in the spaces we skip over?
    </p>
    
    <p>
      I think of my grandmother, who could spend an entire afternoon preparing a single meal. Not because she was inefficient, but because she understood something we have forgotten: the journey is not an obstacle to the destination.
    </p>

    <h2>The Tyranny of Optimization</h2>

    <p>
      Every aspect of modern life has been subjected to the logic of efficiency. We speed-read books that deserve to be savored. We listen to podcasts at double speed. We scroll through art in museums as if checking items off a list.
    </p>

    <p>
      In our rush to consume more, experience more, <em>be</em> more, we have paradoxically become less. We skim the surface of everything and dive deep into nothing.
    </p>

    <PullQuote>
      Speed is the enemy of depth. What we gain in breadth, we lose in understanding.
    </PullQuote>

    <h2>A Defense of Wandering</h2>

    <p>
      There is wisdom in the aimless walk, the unplanned afternoon, the conversation that has nowhere particular to go. These are not wastes of time but investments in a different kind of wealth—the wealth of attention fully given.
    </p>

    <p>
      When we allow ourselves to slow down, we begin to notice what we have been missing:
    </p>

    <ul>
      <li>The particular quality of light at a specific hour</li>
      <li>The way a stranger's face tells a story we will never know</li>
      <li>The texture of our own thoughts when given space to unfold</li>
      <li>The subtle rhythms of places we thought we knew</li>
    </ul>

    <p>
      These are the gifts that slowness offers. They cannot be purchased or scheduled or optimized. They can only be received.
    </p>

    <hr />

    <p>
      Perhaps the most radical act in our accelerated age is simply to stop. To sit with a cup of tea and watch the steam rise. To read a single poem three times. To walk to the corner store instead of ordering delivery.
    </p>

    <p>
      In these small acts of resistance, we recover something essential—the right to our own attention, the freedom to linger in the moments that matter.
    </p>
  </>
);

export default Essay;
