import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Cursor } from "./components/ui/cursor";
import GradualBlur from "./components/GradualBlur";
import Work from "./pages/Work";
import NotFound from "./pages/NotFound";
import { Navigation } from "./components/layout/Navigation";

export default function App() {
  const location = useLocation();

  return (
    <>
      <Cursor />
      <GradualBlur />
      <div
        className="h-screen w-full overflow-y-auto overflow-x-hidden"
      >
        <Navigation />
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route index element={<Work />} />
            <Route path="/work" element={<Work />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AnimatePresence>
      </div>
    </>
  );
}
