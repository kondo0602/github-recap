import './user-header.css'

interface UserHeaderProps {
  avatarUrl: string
  name: string | null
  login: string
}

export function UserHeader({ avatarUrl, name, login }: UserHeaderProps) {
  return (
    <div className="user-header__profile">
      <img src={avatarUrl} alt={login} className="user-header__avatar" />
      <div className="user-header__info">
        <h2 className="user-header__name">{name || login}</h2>
        <p className="user-header__username">@{login}</p>
      </div>
    </div>
  )
}
