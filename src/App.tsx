import { useState } from "react";
import {
    Copy,
    Check,
    Share2,
    Info,
    X,
    Loader2,
    AlertCircle,
    ArrowRight,
    Eraser,
} from "lucide-react";
import { useTraducao } from "@/hooks/useTraducao";
import { TraducaoErrorKind } from "@/services/api";

const MAX_TEXT_LENGTH = 150;

export default function App() {
    const [texto, setTexto] = useState("");
    const [copied, setCopied] = useState(false);
    const [showInfo, setShowInfo] = useState(false);
    const { glosa, loading, error, translate, clear } = useTraducao();

    const handleTranslate = () => {
        const t = texto.trim();
        if (!t || loading || t.length > MAX_TEXT_LENGTH) return;
        translate(t);
    };

    const handleClear = () => {
        setTexto("");
        setCopied(false);
        clear();
    };

    const handleCopy = async () => {
        if (!glosa) return;
        try {
            await navigator.clipboard.writeText(glosa);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {}
    };

    const handleShare = async () => {
        if (!glosa) return;
        const shareData = {
            title: "GlosAI",
            text: `${texto}\n→ ${glosa}\n\n(transcrito por GlosAI)`,
        };
        if (navigator.share) {
            try {
                await navigator.share(shareData);
                return;
            } catch {
                return;
            }
        }
        const url = `https://wa.me/?text=${encodeURIComponent(shareData.text)}`;
        window.open(url, "_blank", "noopener,noreferrer");
    };

    return (
        <main className="h-dvh w-full overflow-hidden bg-background text-foreground">
            <div className="mx-auto flex h-full max-w-6xl flex-col px-5 py-4 sm:px-8 sm:py-6 md:py-8">
                {/* Header */}
                <header className="flex shrink-0 flex-col items-center text-center">
                    <h1 className="flex items-baseline gap-[0.08em] leading-none">
                        <span
                            style={{ fontFamily: "var(--font-serif)" }}
                            className="text-5xl font-semibold tracking-tight text-primary sm:text-6xl md:text-7xl"
                        >
                            Glos
                        </span>
                        <span
                            style={{ fontFamily: "var(--font-display)" }}
                            className="text-5xl font-bold uppercase tracking-tight text-accent sm:text-4xl md:text-7xl"
                        >
                            AI
                        </span>
                    </h1>
                    <p className="mt-2 max-w-xl text-[13px] text-muted-foreground sm:text-sm">
                        Transcreva frases em português para{" "}
                        <span className="font-medium text-primary">Glosa</span> - a notação escrita
                        da Libras.
                    </p>

                    {/* Info toggle */}
                    <div className="relative mt-2">
                        <button
                            type="button"
                            onClick={() => setShowInfo((s) => !s)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/30 hover:text-primary"
                            aria-expanded={showInfo}
                        >
                            {showInfo ? <X className="h-3 w-3" /> : <Info className="h-3 w-3" />}
                            {showInfo ? "Fechar" : "O que é Glosa?"}
                        </button>
                        {showInfo && (
                            <div className="absolute left-1/2 top-full z-10 mt-2 w-[min(92vw,26rem)] -translate-x-1/2 rounded-xl border border-border bg-card p-4 text-left text-xs leading-relaxed text-muted-foreground shadow-lg">
                                <p>
                                    <span className="font-semibold text-primary">Glosa</span> é a
                                    forma escrita de representar a Libras usando palavras do
                                    português em letras maiúsculas, seguindo a ordem em que os
                                    sinais são feitos.
                                </p>
                                <p className="mt-2">
                                    Como a estrutura da Libras é diferente da do português, o GlosAI
                                    ajuda a visualizar a ordem correta da sinalização - útil para
                                    estudo e para se comunicar por texto com pessoas surdas.
                                </p>
                            </div>
                        )}
                    </div>
                </header>

                {/* Main workspace */}
                <section className="mt-4 grid min-h-0 flex-1 grid-cols-1 gap-4 md:mt-6 md:grid-cols-2 md:gap-6">
                    {/* Input */}
                    <div className="flex min-h-0 flex-col rounded-lg border border-border bg-card p-4 shadow-sm sm:p-5">
                        <div className="mb-2 flex items-center justify-between">
                            <label
                                htmlFor="texto"
                                className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary"
                            >
                                Português
                            </label>
                            <span className="text-[11px] text-muted-foreground">
                                {texto.length}/{MAX_TEXT_LENGTH} caracteres
                            </span>
                        </div>
                        <textarea
                            id="texto"
                            value={texto}
                            maxLength={MAX_TEXT_LENGTH}
                            onChange={(e) => setTexto(e.target.value.slice(0, MAX_TEXT_LENGTH))}
                            onKeyDown={(e) => {
                                if ((e.metaKey || e.ctrlKey) && e.key === "Enter")
                                    handleTranslate();
                            }}
                            placeholder="Ex: Eu vou ao mercado amanhã de manhã."
                            className="min-h-0 flex-1 resize-none rounded-lg border border-transparent bg-transparent p-1 text-base leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/60 focus:border-transparent"
                            style={{ fontFamily: "var(--font-sans)" }}
                        />
                        <div className="mt-3 flex items-center justify-between gap-3">
                            <span className="hidden text-[11px] text-muted-foreground sm:inline">
                                Ctrl + Enter
                            </span>
                            <button
                                type="button"
                                onClick={handleTranslate}
                                disabled={loading || !texto.trim()}
                                className="inline-flex items-center justify-center gap-2 rounded border bg-primary px-3 py-2 text-xs font-medium text-accent-foreground hover:bg-primary/90 active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                        Transcrevendo...
                                    </>
                                ) : (
                                    <>
                                        <ArrowRight className="h-3.5 w-3.5" />
                                        Transcrever
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Output */}
                    <div className="flex min-h-0 flex-col rounded-lg border border-primary/15 bg-primary/3 p-4 shadow-sm sm:p-5">
                        <div className="mb-2 flex items-center justify-between">
                            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                                Glosa (Libras)
                            </span>
                            <span
                                className="text-[11px] uppercase tracking-widest text-accent"
                                style={{ fontFamily: "var(--font-display)" }}
                            >
                                saída
                            </span>
                        </div>

                        <div className="min-h-0 flex-1 overflow-auto">
                            {error ? (
                                <ErrorBox kind={error.kind} message={error.message} />
                            ) : glosa ? (
                                <p
                                    className="text-2xl font-semibold leading-snug text-primary sm:text-xl"
                                    style={{
                                        fontFamily: "var(--font-serif)",
                                        letterSpacing: "0.01em",
                                    }}
                                >
                                    {glosa.split(/\s+/).map((w, i) => (
                                        <span key={i} className="mr-2 inline-block">
                                            {w}
                                        </span>
                                    ))}
                                </p>
                            ) : (
                                <p className="text-sm italic text-muted-foreground">
                                    A transcrição aparecerá aqui em letras maiúsculas.
                                </p>
                            )}
                        </div>

                        <div className="mt-3 flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handleClear}
                                disabled={!texto.trim() && !glosa && !error}
                                className="inline-flex items-center gap-1.5 rounded border border-primary/20 bg-card px-3 py-2 text-xs font-medium text-primary transition-colors hover:bg-primary/5 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <Eraser className="h-3.5 w-3.5" />
                                Limpar
                            </button>
                            <button
                                type="button"
                                onClick={handleCopy}
                                disabled={!glosa}
                                className="inline-flex items-center gap-1.5 rounded border border-primary/20 bg-card px-3 py-2 text-xs font-medium text-primary transition-colors hover:bg-primary/5 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {copied ? (
                                    <>
                                        <Check className="h-3.5 w-3.5" />
                                        Copiado
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-3.5 w-3.5" />
                                        Copiar
                                    </>
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={handleShare}
                                disabled={!glosa}
                                className="inline-flex items-center gap-1.5 rounded bg-accent px-3 py-2 text-xs font-medium text-accent-foreground shadow-sm transition-all hover:brightness-105 active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <Share2 className="h-3.5 w-3.5" />
                                Compartilhar
                            </button>
                        </div>
                    </div>
                </section>

                <footer className="mt-3 shrink-0 text-center text-[11px] text-muted-foreground md:mt-4">
                    Feito para quem aprende e usa Libras.
                </footer>
            </div>
        </main>
    );
}

function ErrorBox({ kind, message }: { kind: TraducaoErrorKind; message: string }) {
    const styleMap: Record<TraducaoErrorKind, string> = {
        validation:
            "border-amber-300 bg-amber-50 text-amber-700",
        out_of_scope:
            "border-blue-300 bg-blue-50 text-blue-700",
        rate_limit:
            "border-orange-300 bg-orange-50 text-orange-700",
        generic:
            "border-destructive/30 bg-destructive/5 text-destructive",
    };

    return (
        <div
            className={`flex items-start gap-2 rounded-lg border p-3 text-sm ${styleMap[kind]}`}
        >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{message}</span>
        </div>
    );
}
