import { useEffect, useState } from "react";
import { Trash2, CheckCircle, XCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { getApplications, updateApplicationStatus, deleteApplication } from "@/lib/api";
import { format, parseISO } from "date-fns";
import { uk } from "date-fns/locale";
import { cn } from "@/lib/utils";

const statusOptions = [
  { value: "new", label: "Нова", icon: Clock, color: "text-yellow-400" },
  { value: "reviewed", label: "Переглянуто", icon: Clock, color: "text-blue-400" },
  { value: "accepted", label: "Прийнято", icon: CheckCircle, color: "text-green-400" },
  { value: "rejected", label: "Відхилено", icon: XCircle, color: "text-red-400" },
];

export default function AdminApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    try {
      const res = await getApplications();
      setApplications(res.data);
    } catch (error) {
      console.error("Error fetching applications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await updateApplicationStatus(id, status);
      toast.success("Статус оновлено");
      fetchApplications();
    } catch (error) {
      toast.error("Помилка оновлення");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Видалити цю заявку?")) return;
    try {
      await deleteApplication(id);
      toast.success("Заявку видалено");
      fetchApplications();
    } catch (error) {
      toast.error("Помилка видалення");
    }
  };

  const formatDate = (dateStr) => {
    try {
      return format(parseISO(dateStr), "d MMM yyyy, HH:mm", { locale: uk });
    } catch {
      return dateStr;
    }
  };

  const getStatusInfo = (status) => {
    return statusOptions.find(s => s.value === status) || statusOptions[0];
  };

  return (
    <div data-testid="admin-applications">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading font-bold text-3xl uppercase tracking-tight">
            Заявки
          </h1>
          <p className="text-muted-foreground mt-1">
            {applications.filter(a => a.status === "new").length} нових заявок
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      ) : (
        <div className="bg-card border border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10">
                  <TableHead>Ім'я</TableHead>
                  <TableHead>Вік</TableHead>
                  <TableHead>Позиція</TableHead>
                  <TableHead>Контакт</TableHead>
                  <TableHead>Дата</TableHead>
                  <TableHead>Статус</TableHead>
                  <TableHead className="text-right">Дії</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((app) => {
                  const statusInfo = getStatusInfo(app.status);
                  return (
                    <TableRow 
                      key={app.id} 
                      className={cn(
                        "border-white/10",
                        app.status === "new" && "bg-yellow-500/5"
                      )}
                    >
                      <TableCell className="font-medium">{app.full_name}</TableCell>
                      <TableCell>{app.age}</TableCell>
                      <TableCell>{app.position}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{app.contact}</TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(app.created_at)}</TableCell>
                      <TableCell>
                        <Select
                          value={app.status}
                          onValueChange={(value) => handleStatusChange(app.id, value)}
                        >
                          <SelectTrigger className="w-[140px]">
                            <SelectValue>
                              <span className={cn("flex items-center gap-2", statusInfo.color)}>
                                <statusInfo.icon className="h-4 w-4" />
                                {statusInfo.label}
                              </span>
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {statusOptions.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                <span className={cn("flex items-center gap-2", opt.color)}>
                                  <opt.icon className="h-4 w-4" />
                                  {opt.label}
                                </span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() => handleDelete(app.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {applications.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                      Заявок ще не отримано
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Experience details modal would go here for detailed view */}
    </div>
  );
}
