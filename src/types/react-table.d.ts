import "@tanstack/react-table";

declare module "@tanstack/react-table" {
    interface ColumnMeta<TData, TValue> {
        className?: string;
        /** Nombre que se muestra en el menú de columnas; sin él la columna no aparece ahí. */
        label?: string;
    }
}
