// EXAMPLE DATA ONLY: hand-written, approximate coordinates of real public landmarks. Not live Grok output.
window.SAMPLES = {
  lisbon: {
    city: "Lisbon", pace: "relaxed", interests: "history, viewpoints",
    start_point: { label: "Start", name: "Rossio Square", lat: 38.7139, lon: -9.1394 },
    days: [
      { title: "Day 1: Baixa, Alfama and the river", distance_km_estimate: 4.5, stops: [
        { letter: "A", name: "Rossio Square (start)", lat: 38.7139, lon: -9.1394, tag: "Free", note: "Central square with the wave-pattern pavement.", hours_note: "Open air, always accessible." },
        { letter: "B", name: "Castelo de São Jorge", lat: 38.7139, lon: -9.1334, tag: "Paid", note: "Hilltop castle with city views. The only paid stop today.", hours_note: "Ticketed; hours vary by season. Verify before you go." },
        { letter: "C", name: "Miradouro de Santa Luzia", lat: 38.7131, lon: -9.1305, tag: "Free", note: "Terrace viewpoint over Alfama rooftops.", hours_note: "Open air." },
        { letter: "D", name: "Lisbon Cathedral (Sé) exterior", lat: 38.7098, lon: -9.1327, tag: "Free", note: "Romanesque facade; look from outside for free.", hours_note: "Exterior always visible; interior hours differ." },
        { letter: "E", name: "Praça do Comércio", lat: 38.7075, lon: -9.1364, tag: "Free", note: "Riverfront plaza and triumphal arch.", hours_note: "Open air." }
      ]},
      { title: "Day 2: Chiado and Bairro Alto", distance_km_estimate: 3.8, stops: [
        { letter: "A", name: "Rossio Square (start)", lat: 38.7139, lon: -9.1394, tag: "Free", note: "Same start as day 1.", hours_note: "Open air." },
        { letter: "B", name: "Carmo Convent ruins", lat: 38.7121, lon: -9.1403, tag: "Paid", note: "Roofless Gothic church ruins. The only paid stop today.", hours_note: "Ticketed; closed some days. Verify before you go." },
        { letter: "C", name: "Miradouro de São Pedro de Alcântara", lat: 38.7152, lon: -9.1441, tag: "Free", note: "Garden viewpoint facing the castle hill.", hours_note: "Open air." },
        { letter: "D", name: "Príncipe Real garden", lat: 38.7160, lon: -9.1478, tag: "Free", note: "Shaded square with a huge cedar canopy.", hours_note: "Open air." },
        { letter: "E", name: "Praça Luís de Camões", lat: 38.7107, lon: -9.1424, tag: "Free", note: "Lively square at the heart of Chiado.", hours_note: "Open air." },
        { letter: "F", name: "Pink Street (Rua Nova do Carvalho)", lat: 38.7060, lon: -9.1445, tag: "Free", note: "Pink-painted street, nice at dusk.", hours_note: "Open air; bars open late." }
      ]}
    ]
  },
  vilnius: {
    city: "Vilnius", pace: "moderate", interests: "old town, architecture",
    start_point: { label: "Start", name: "Cathedral Square", lat: 54.6857, lon: 25.2875 },
    days: [
      { title: "Day 1: Old Town loop", distance_km_estimate: 4.2, stops: [
        { letter: "A", name: "Cathedral Square (start)", lat: 54.6857, lon: 25.2875, tag: "Free", note: "Main square with the cathedral and belfry.", hours_note: "Open air." },
        { letter: "B", name: "Gediminas Tower", lat: 54.6866, lon: 25.2909, tag: "Paid", note: "Small hill tower with views; the museum inside is ticketed. The only paid stop.", hours_note: "Ticketed; hours vary by season. Verify before you go." },
        { letter: "C", name: "Church of St. Anne (exterior)", lat: 54.6813, lon: 25.2914, tag: "Free", note: "Flamboyant Gothic brick facade.", hours_note: "Exterior always visible." },
        { letter: "D", name: "Užupis neighbourhood", lat: 54.6808, lon: 25.2954, tag: "Free", note: "Artsy district across the river.", hours_note: "Open streets." },
        { letter: "E", name: "Town Hall Square", lat: 54.6785, lon: 25.2873, tag: "Free", note: "The historic old-town square.", hours_note: "Open air." },
        { letter: "F", name: "Gates of Dawn", lat: 54.6742, lon: 25.2896, tag: "Free", note: "Last surviving city gate with a chapel.", hours_note: "Gate passage always open; chapel hours vary." }
      ]}
    ]
  }
};
