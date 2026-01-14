import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Post from "./pages/Posts/{slug}";
import About from "./pages/About/About";
import Login from "./pages/Auth/Login";
import Signup from "./pages/Auth/Signup";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import CreatePost from "./pages/CreatePosts/CreatePost";
import NotFound from "./pages/NotFound/NotFound";
import { ProtectedRoute } from "./components/routes/ProtectedRoute";
import { PublicRoute } from "./components/routes/PublicRoute";
import { AuthBootstrap } from "./components/routes/AuthBootstrap";
import Me from "./pages/Auth/Me";
import { Posts } from "./pages/Posts/Posts";
import EditPost from "./pages/EditPosts/EditPost";

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthBootstrap>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/posts" element={<Posts />} />
              <Route path="/posts/:slug" element={<Post />} />
              <Route path="/about" element={<About />} />

              <Route element={<PublicRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
              </Route>

              <Route element={<ProtectedRoute />}>
                <Route path="/post/new" element={<CreatePost />} />
                <Route path="/post/edit/:slug" element={<EditPost />} />
                <Route path="/me" element={<Me />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthBootstrap>
    </QueryClientProvider>
  );
}

export default App;
