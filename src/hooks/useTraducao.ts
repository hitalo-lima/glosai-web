import { useState, useCallback } from "react";
import { traduzir, TraducaoError } from "@/services/api";

export function useTraducao() {
    const [glosa, setGlosa] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<TraducaoError | null>(null);

    const translate = useCallback(async (texto: string) => {
        setLoading(true);
        setError(null);
        try {
            const result = await traduzir(texto);
            setGlosa(result);
        } catch (e) {
            if (e instanceof TraducaoError) setError(e);
            else setError(new TraducaoError("generic", "Algo deu errado, tente novamente."));
            setGlosa("");
        } finally {
            setLoading(false);
        }
    }, []);

    const clear = useCallback(() => {
        setGlosa("");
        setError(null);
        setLoading(false);
    }, []);

    return { glosa, loading, error, translate, clear };
}
