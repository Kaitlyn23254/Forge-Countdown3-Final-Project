export default function NewsSection({ articles, visibleCount, onLoadMore }) {
  const visible = articles.slice(0, visibleCount)

  return (
    <section>
      <h2>Top Stories</h2>
      {visible.map((article, i) => {
        // images are nested inside media → media-metadata array
        const media = article.media?.[0]
        const img = media?.['media-metadata']?.[2]  // index 2 = largest size

        return (
          <div key={article.id || i}>
            {img && <img src={img.url} alt={article.title} width={200} />}
            <h3>{article.title}</h3>
            <p>{article.byline}</p>
            <p>{article.abstract}</p>
            <a href={article.url} target="_blank" rel="noopener noreferrer">
              Read on NYT →
            </a>
          </div>
        )
      })}

      {visibleCount < articles.length && (
        <button onClick={onLoadMore}>
          Load more ({articles.length - visibleCount} remaining)
        </button>
      )}
    </section>
  )
}