import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { adminLogin } from "@/lib/api";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.username || !form.password) {
      toast.error("Введіть логін та пароль");
      return;
    }

    setLoading(true);
    try {
      const res = await adminLogin(form);
      localStorage.setItem("admin_token", res.data.token);
      toast.success("Успішний вхід!");
      navigate("/admin");
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Невірний логін або пароль");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4" data-testid="admin-login-page">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded flex items-center justify-center mx-auto mb-4">
            <span className="font-heading font-black text-2xl text-white">FC</span>
          </div>
          <h1 className="font-heading font-bold text-2xl uppercase tracking-wider">
            Адмін панель
          </h1>
          <p className="text-muted-foreground mt-2">FC Region</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-card border border-white/10 p-6 md:p-8 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="username">Логін</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="username"
                placeholder="admin"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="pl-10 bg-white/5 border-white/10"
                data-testid="login-username"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Пароль</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="pl-10 bg-white/5 border-white/10"
                data-testid="login-password"
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full font-heading font-bold uppercase tracking-wider"
            disabled={loading}
            data-testid="login-submit"
          >
            {loading ? (
              <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              "Увійти"
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Логін: admin / Пароль: admin123
        </p>
      </motion.div>
    </div>
  );
}
