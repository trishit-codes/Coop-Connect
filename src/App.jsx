import { useState } from "react";
import Login from "./views/Login";
import CustomerView from "./views/CustomerView";
import WorkerView from "./views/WorkerView";
import AdminView from "./views/AdminView";
import { AppContext } from "./context/AppContext";
import { initialState } from "./data/initialState";

export default function App() {
  const [user, setUser] = useState(null);
  const [appState, setAppState] = useState(initialState);

  const login = (role) => setUser(role);
  const logout = () => setUser(null);
  const updateState = (updater) => setAppState(prev => updater(prev));

  return (
    <AppContext.Provider value={{ user, appState, updateState, logout }}>
      {!user && <Login onLogin={login} />}
      {user === "customer" && <CustomerView />}
      {user === "worker" && <WorkerView />}
      {user === "admin" && <AdminView />}
    </AppContext.Provider>
  );
}
