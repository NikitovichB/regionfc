import { useState } from "react";
import { motion } from "framer-motion";
import { Send, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { submitApplication } from "@/lib/api";

const positions = [
  { value: "Воротар", label: "Воротар" },
  { value: "Захисник", label: "Захисник" },
  { value: "Півзахисник", label: "Півзахисник" },
  { value: "Нападник", label: "Нападник" },
];

export default function JoinTeamPage() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    age: "",
    position: "",
    experience: "",
    contact: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.full_name || !form.age || !form.position || !form.contact) {
      toast.error("Будь ласка, заповніть усі обов'язкові поля");
      return;
    }

    setLoading(true);
    try {
      await submitApplication({
        ...form,
        age: parseInt(form.age),
      });
      setSubmitted(true);
      toast.success("Заявку успішно надіслано!");
    } catch (error) {
      console.error("Error submitting application:", error);
      toast.error("Помилка при надсиланні заявки");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen pt-24 pb-20 flex items-center justify-center" data-testid="join-success">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md mx-auto px-4"
        >
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-10 w-10 text-green-400" />
          </div>
          <h1 className="font-heading font-black text-4xl uppercase tracking-tighter mb-4">
            Дякуємо!
          </h1>
          <p className="text-muted-foreground text-lg mb-8">
            Вашу заявку успішно отримано. Ми зв'яжемося з вами найближчим часом.
          </p>
          <Button onClick={() => setSubmitted(false)} variant="outline">
            Подати ще одну заявку
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20" data-testid="join-page">
      {/* Header */}
      <section className="py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="font-heading font-black text-5xl md:text-7xl uppercase tracking-tighter mb-4">
              Приєднуйся до <span className="text-primary">команди</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Хочеш грати у футбол? Заповни форму нижче, і ми зв'яжемося з тобою!
            </p>
          </motion.div>
        </div>
      </section>

      {/* Form */}
      <section className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          onSubmit={handleSubmit}
          className="bg-card border border-white/10 p-6 md:p-8 space-y-6"
        >
          <div className="space-y-2">
            <Label htmlFor="full_name">Повне ім'я *</Label>
            <Input
              id="full_name"
              placeholder="Іван Петренко"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="bg-white/5 border-white/10"
              data-testid="input-name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="age">Вік *</Label>
            <Input
              id="age"
              type="number"
              min="10"
              max="60"
              placeholder="25"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              className="bg-white/5 border-white/10"
              data-testid="input-age"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="position">Позиція *</Label>
            <Select
              value={form.position}
              onValueChange={(value) => setForm({ ...form, position: value })}
            >
              <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-position">
                <SelectValue placeholder="Оберіть позицію" />
              </SelectTrigger>
              <SelectContent>
                {positions.map((pos) => (
                  <SelectItem key={pos.value} value={pos.value}>
                    {pos.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="experience">Досвід гри</Label>
            <Textarea
              id="experience"
              placeholder="Опишіть ваш футбольний досвід..."
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
              className="bg-white/5 border-white/10 min-h-[100px]"
              data-testid="input-experience"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact">Контактна інформація *</Label>
            <Input
              id="contact"
              placeholder="Телефон або email"
              value={form.contact}
              onChange={(e) => setForm({ ...form, contact: e.target.value })}
              className="bg-white/5 border-white/10"
              data-testid="input-contact"
            />
          </div>

          <Button
            type="submit"
            className="w-full font-heading font-bold uppercase tracking-wider"
            disabled={loading}
            data-testid="submit-btn"
          >
            {loading ? (
              <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Надіслати заявку
              </>
            )}
          </Button>
        </motion.form>
      </section>
    </div>
  );
}
