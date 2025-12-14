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
  return (
    <div className="top-repositories">
      <span className="top-repositories__label">TOP 5 REPOSITORIES</span>
      {repositories.length > 0 ? (
        <ul className="top-repositories__list">
          {repositories.map((repo, index) => (
            <li key={repo.name} className="top-repositories__item">
              <span className="top-repositories__rank">{index + 1}</span>
              <a href={repo.url} target="_blank" rel="noopener noreferrer" className="top-repositories__name">
                {repo.name}
              </a>
              <span className="top-repositories__commits">
                {repo.commits}<span className="top-repositories__commits-label">commits</span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <span className="top-repositories__empty">NO DATA</span>
      )}
    </div>
  )
}
