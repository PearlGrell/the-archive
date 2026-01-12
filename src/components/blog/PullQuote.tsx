interface PullQuoteProps {
  children: React.ReactNode;
}

const PullQuote = ({ children }: PullQuoteProps) => {
  return (
    <aside className="pull-quote">
      "{children}"
    </aside>
  );
};

export default PullQuote;
