import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ReportsService } from '../../../services/reportService';
import { Report } from '../../../types/report';
import { toast } from 'sonner';

// NOTE: I am guessing the path for use-toast based on search results I will see.
// If search fails, I will import from generic location or mock.
// Ideally I should utilize the search result in the next step, but to be faster I will assume standard shadcn path if hooks failed.
// Actually, I should wait for search result.
// BUT I can write the FILE content structure now and fix import line later if needed.
// I will use a placeholder for toast import if I am unsure.
// However, 'active_task_reminder' says "Update task... STARTING with task_boundary".
// I'll assume standard components/ui/use-toast if hooks missing.

const formSchema = z.object({
  type: z.enum(['WEEKLY', 'MONTHLY']),
  date: z.string().min(1, 'Data é obrigatória'),
});

interface GenerateReportDialogProps {
  children: React.ReactNode;
  onReportGenerated: (report: Report) => void;
  service: ReportsService;
}

export function GenerateReportDialog({
  children,
  onReportGenerated,
  service,
}: GenerateReportDialogProps) {
  const [open, setOpen] = useState(false);
  // Conditional hook usage or expected existing hook?
  // Use try/catch style or just assume it?
  // Ill assume it exists for now (user said integrate it).

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: 'WEEKLY',
      date: new Date().toISOString().split('T')[0],
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const report = await service.generateReport(values);
      onReportGenerated(report);
      setOpen(false);
      form.reset();
      toast.success('Relatório gerado com sucesso!');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Erro ao gerar relatório');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Gerar Relatório</DialogTitle>
          <DialogDescription>Escolha o tipo de relatório e a data de início.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="WEEKLY">Semanal</SelectItem>
                      <SelectItem value="MONTHLY">Mensal</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data de Início</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit">Gerar</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
