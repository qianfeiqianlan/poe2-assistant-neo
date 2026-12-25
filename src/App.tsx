import { Link, NavLink, Route, Routes } from 'react-router-dom';
import RatesPage from './pages/RatesPage';

export default function App() {
  return (
    <div className="shell">
      <header className="site-header">
        <div className="brand">
          <span className="brand-orb" aria-hidden="true" />
          <div>
            <h1 className="brand-title">PoE2 助手</h1>
            <p className="brand-sub">流放之路 2 · 实用小工具合集</p>
          </div>
        </div>
        <nav className="site-nav" aria-label="功能导航">
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            通货汇率
          </NavLink>
          {/* 后续小功能在这里加 NavLink */}
        </nav>
      </header>

      <main className="site-main">
        <Routes>
          <Route path="/" element={<RatesPage />} />
          <Route
            path="*"
            element={
              <div className="panel notfound">
                页面不存在，<Link to="/">回到首页</Link>
              </div>
            }
          />
        </Routes>
      </main>

      <footer className="site-footer">
        <p>
          数据来源{' '}
          <a href="https://poe2scout.com" target="_blank" rel="noreferrer">
            POE2 Scout
          </a>{' '}
          （每日价格快照，由 GitHub Action 每天自动更新两次）· 本站为非官方粉丝工具，与 Grinding Gear Games
          无关
        </p>
        <p>
          <a href="https://github.com/qianfeiqianlan/poe2-assistant-neo" target="_blank" rel="noreferrer">
            GitHub 仓库
          </a>
        </p>
      </footer>
    </div>
  );
}
