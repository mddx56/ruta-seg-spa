import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/custom/button";
import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Clock } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, parseISO } from "date-fns";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
}

export function DataTable<TData, TValue>({
  columns,
  data,
}: DataTableProps<TData, TValue>) {
  const [timeFrom, setTimeFrom] = useState('');
  const [timeTo, setTimeTo] = useState('');

  const filteredData = useMemo(() => {
    if (!timeFrom && !timeTo) return data;
    return data.filter((item: any) => {
      let t = '';
      try { 
         // Comparar sobre el server_time local
         t = format(parseISO(item.server_time), 'HH:mm'); 
      } catch { 
         return true; 
      }
      
      if (timeFrom && t < timeFrom) return false;
      if (timeTo && t > timeTo) return false;
      return true;
    });
  }, [data, timeFrom, timeTo]);

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const timeOptions = useMemo(() => {
    const opts = [];
    for (let h = 0; h < 24; h++) {
      const hh = h.toString().padStart(2, '0');
      opts.push(`${hh}:00`);
      opts.push(`${hh}:30`);
    }
    opts.push('23:59'); // Para cierre del día final
    return opts;
  }, []);

  return (
    <div className="space-y-4">
      {/* ── Toolbar de Filtros ── */}
      <div className="flex items-center gap-4 py-2">
        <div className="flex items-center gap-2">
           <Clock className="w-4 h-4 text-muted-foreground" />
           <span className="text-sm font-medium">Hora Servidor:</span>
        </div>
        <div className="flex items-center gap-2">
          <Select value={timeFrom || "all"} onValueChange={(val) => setTimeFrom(val === "all" ? '' : val)}>
            <SelectTrigger className="w-[110px] h-9">
              <SelectValue placeholder="Desde" />
            </SelectTrigger>
            <SelectContent className="max-h-[250px]">
              <SelectItem value="all">Desde</SelectItem>
              {timeOptions.map((t) => (
                <SelectItem key={`from-${t}`} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="text-sm text-muted-foreground">a</span>
          <Select value={timeTo || "all"} onValueChange={(val) => setTimeTo(val === "all" ? '' : val)}>
            <SelectTrigger className="w-[110px] h-9">
              <SelectValue placeholder="Hasta" />
            </SelectTrigger>
            <SelectContent className="max-h-[250px]">
              <SelectItem value="all">Hasta</SelectItem>
              {timeOptions.map((t) => (
                <SelectItem key={`to-${t}`} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {(timeFrom || timeTo) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setTimeFrom(''); setTimeTo(''); }}
              className="h-9 px-3 text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
            >
              Limpiar
            </Button>
          )}
        </div>
      </div>

      {/* ── Tabla ── */}
      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="bg-muted/40 hover:bg-muted/40">
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id} className="py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap">
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="hover:bg-muted/30 transition-colors group"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-2.5">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  No hay resultados en el rango de hora seleccionado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* ── Paginación ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-2">
        <div className="flex-1 text-sm text-muted-foreground whitespace-nowrap">
          {table.getFilteredRowModel().rows.length} fila(s)
        </div>
        <div className="flex flex-wrap items-center space-x-6 lg:space-x-8">
          <div className="flex items-center space-x-2">
            <p className="text-sm font-medium">Filas por pág.</p>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(value) => {
                table.setPageSize(Number(value));
              }}
            >
              <SelectTrigger className="h-8 w-[70px]">
                <SelectValue placeholder={table.getState().pagination.pageSize} />
              </SelectTrigger>
              <SelectContent side="top">
                {[10, 20, 50, 100].map((pageSize) => (
                  <SelectItem key={pageSize} value={`${pageSize}`}>
                    {pageSize}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex w-[100px] items-center justify-center text-sm font-medium">
            Página {table.getState().pagination.pageIndex + 1} de{" "}
            {table.getPageCount() || 1}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
            >
              <ChevronsLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              disabled={!table.getCanNextPage()}
            >
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
