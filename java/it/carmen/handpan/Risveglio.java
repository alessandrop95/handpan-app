package it.carmen.handpan;

/** Al ritorno in primo piano controlla che la pagina risponda e si veda: se no la ridisegna e, se non basta, la ricrea. */
class Risveglio {
    interface Casa {
        void chiama();
        void guarda(Occhio o);
        void ridisegna();
        void ricrea(String motivo);
        void fra(long ms, Runnable r);
    }
    interface Occhio { void visto(boolean vuoto); }

    private final Casa casa;
    private int turno;
    private boolean viva;

    Risveglio(Casa c) { casa = c; }

    /** La pagina ha risposto, dopo aver disegnato due fotogrammi. */
    void viva() { viva = true; }

    void ferma() { turno++; }

    void parti() {
        turno++;
        viva = false;
        casa.chiama();
        prova(turno, 1, 900);
    }

    private void prova(final int t, final int giro, long ms) {
        casa.fra(ms, new Runnable() {
            @Override public void run() {
                if (t != turno) return;
                casa.guarda(new Occhio() {
                    @Override public void visto(boolean vuoto) {
                        if (t != turno || (viva && !vuoto)) return;
                        if (giro == 1) {
                            viva = false;
                            casa.ridisegna();
                            casa.chiama();
                            prova(t, 2, 1500);
                        } else {
                            turno++;
                            casa.ricrea(viva ? "schermo vuoto" : "pagina ferma");
                        }
                    }
                });
            }
        });
    }
}
