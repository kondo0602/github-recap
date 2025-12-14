import './top-repositories.css'

interface Repository {
  name: string
  url: string
  commits: number
}

interface TopRepositoriesProps {
  repositories: Repository[]
}

export function TopRepositories({ repositories }: TopRepositoriesProps) {
  const slots = Array.from({ length: 5 }, (_, i) => repositories[i] ?? null)

  return (
    <div className="top-repositories">
      <span className="top-repositories__label">TOP 5 REPOSITORIES</span>
      <ul className="top-repositories__list">
        {slots.map((repo, index) => (
          <li key={repo?.name ?? index} className="top-repositories__item">
            <span className="top-repositories__rank">{index + 1}</span>
            {repo ? (
              <>
                <a href={repo.url} target="_blank" rel="noopener noreferrer" className="top-repositories__name">
                  {repo.name}
                </a>
                <span className="top-repositories__commits">
                  {repo.commits}<span className="top-repositories__commits-label">commits</span>
                </span>
              </>
            ) : (
              <span className="top-repositories__name top-repositories__name--empty">-</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
