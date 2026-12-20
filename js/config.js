/* =====================================================================
   RUOTA · tutti i dati del sito
   ---------------------------------------------------------------------
   Questo è l'UNICO file da modificare per cambiare testi, prezzi,
   orari e numero WhatsApp. Tutto il resto legge da qui.
   La pizzeria è INVENTATA: nome, indirizzo, prezzi e numero sono di prova.
   ===================================================================== */

window.RUOTA = {
  nome: 'Ruota',
  sottotitolo: 'Pizzeria a legna · Adrano',
  frase: "Sul versante ovest dell'Etna. Ogni sera, quattro pizze sorgono dal vulcano.",

  // Numero WhatsApp con prefisso internazionale, senza + e senza spazi.
  // DI PROVA: sostituiscilo con quello vero prima di pubblicare.
  whatsapp: '390000000000',
  telefonoVisibile: '+39 000 000 0000',
  indirizzo: "Via dell'Etna 00, 95031 Adrano (CT)",
  mappe: 'https://www.google.com/maps/search/?api=1&query=Adrano+CT',
  datiDiProva: true, // mostra l'avviso "dati di prova" nel sito

  /* Le quattro pizze del palco: sorgono una dopo l'altra mentre scorri.
     ora = l'ora a cui "sorge" (la serata passa con lo scroll).
     volanti = gli ingredienti che le girano intorno (file in img/ingredienti/). */
  palco: [
    {
      id: 'margherita', nome: 'Margherita', ora: '19:00',
      titolo: 'Alle <em>19:00</em> sorge la prima.',
      testo: 'La più semplice, quella che dice tutto del forno: pomodoro, fiordilatte, basilico.',
      ingredienti: [['Pomodoro San Marzano', 'DOP'], ['Fiordilatte', 'Agerola'], ['Basilico', 'fresco'], ["Olio d'oliva", 'Etna']],
      prezzo: 7.5,
      volanti: ['basilico', 'pomodorino', 'basilico'],
    },
    {
      id: 'etna', nome: 'Etna', ora: '20:00',
      titolo: 'Alle <em>20:00</em> quella del vulcano.',
      testo: 'Bianca e affumicata: salsiccia al finocchietto, funghi e provola che fila.',
      ingredienti: [['Salsiccia al finocchietto', 'Sicilia'], ['Funghi', 'Etna'], ['Provola affumicata', 'Nebrodi'], ['Prezzemolo', 'fresco']],
      prezzo: 9.5,
      volanti: ['fungo', 'fungo', 'fungo'],
    },
    {
      id: 'bronte', nome: 'Bronte', ora: '21:00',
      titolo: 'Alle <em>21:00</em> la verde.',
      testo: 'Il pistacchio di Bronte, a dieci minuti da qui, con mortadella e stracciatella a crudo.',
      ingredienti: [['Crema di pistacchio', 'Bronte'], ['Mortadella', 'IGP'], ['Stracciatella', 'a crudo'], ['Granella di pistacchio', 'tostata']],
      prezzo: 11,
      volanti: ['pistacchi', 'pistacchi', 'pistacchi'],
    },
    {
      id: 'norma', nome: 'Norma', ora: '22:00',
      titolo: 'Alle <em>22:00</em> la catanese.',
      testo: "La pasta più famosa di Catania diventa pizza: melanzane fritte e una nevicata di ricotta salata.",
      ingredienti: [['Pomodoro San Marzano', 'DOP'], ['Melanzane fritte', 'nostrane'], ['Ricotta salata', 'stagionata'], ['Basilico', 'fresco']],
      prezzo: 9,
      volanti: ['melanzana', 'ricotta', 'basilico'],
    },
  ],

  /* Il menu completo (sezione sotto il palco). Le prime quattro sono quelle del palco. */
  menu: [
    { nome: 'Margherita', desc: 'Pomodoro, fiordilatte, basilico, olio', prezzo: 7.5 },
    { nome: 'Etna', desc: 'Salsiccia, funghi, provola affumicata', prezzo: 9.5 },
    { nome: 'Bronte', desc: 'Crema di pistacchio, mortadella, stracciatella', prezzo: 11 },
    { nome: 'Norma', desc: 'Pomodoro, melanzane fritte, ricotta salata', prezzo: 9 },
    { nome: 'Marinara', desc: 'Pomodoro, aglio, origano, olio', prezzo: 6 },
    { nome: 'Diavola', desc: 'Pomodoro, fiordilatte, salame piccante', prezzo: 8.5 },
    { nome: 'Capricciosa', desc: 'Prosciutto cotto, funghi, carciofi, olive', prezzo: 9.5 },
    { nome: 'Ortolana', desc: 'Verdure grigliate di stagione, fiordilatte', prezzo: 9 },
  ],

  /* La sezione sull'impasto: tre numeri. */
  impasto: [
    { numero: '48', unita: 'ore', testo: 'di lievitazione lenta, in frigo, per un impasto leggero.' },
    { numero: '485', unita: '°C', testo: "nel forno a legna d'arancio e faggio." },
    { numero: '90', unita: 'secondi', testo: 'di cottura. Poi la pizza è tua.' },
  ],

  orari: [
    ['Lunedì', 'chiuso'],
    ['Martedì – Venerdì', '19:00 – 23:30'],
    ['Sabato e Domenica', '19:00 – 00:30'],
  ],
  orariRitiro: ['19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00'],
};
