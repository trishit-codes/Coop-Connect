import { HashRouter, Routes, Route } from 'react-router-dom'
import { StoreProvider } from './lib/store'
import Landing from './pages/Landing'
import AppShell from './pages/AppShell'
import Home from './pages/Home'
import Book from './pages/Book'
import Bookings from './pages/Bookings'
import Tasks from './pages/Tasks'
import Earnings from './pages/Earnings'
import Governance from './pages/Governance'

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/app" element={<AppShell />}>
            <Route index element={<Home />} />
            <Route path="book" element={<Book />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="earnings" element={<Earnings />} />
            <Route path="governance" element={<Governance />} />
          </Route>
        </Routes>
      </HashRouter>
    </StoreProvider>
  )
}
