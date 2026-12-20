import credits from './credits.json' with { type: 'json' }

export const categories = ['All', 'Nature', 'Culture', 'Hidden Gems']

export const places = [
  {
    id: 'patagonia', name: 'Patagonia', country: 'Chile & Argentina', category: 'Nature',
    lat: -51, lon: -73, focus: '62% 60%',
    alt: 'Sunlight breaks through peach clouds over the Cuernos del Paine and the lake below.',
    fact: 'The dark tips of the Cuernos are older than the granite beneath them.',
    source: 'https://www.allenglazner.com/field-notes/patagonia-march-2025-1', sourceName: 'Allen Glazner, geologist',
  },
  {
    id: 'kyoto', name: 'Kyoto', country: 'Japan', category: 'Culture',
    lat: 34.9672, lon: 135.7728, focus: '58% 50%',
    alt: 'A path curves through the vermilion torii gates of Fushimi Inari.',
    fact: 'Some stone foxes at Fushimi Inari hold rice granary keys in their teeth.',
    source: 'https://kyoto.travel/en/destinations/fushimi-inaritaisha-shrine/', sourceName: 'Kyoto Travel',
  },
  {
    id: 'lofoten', name: 'Lofoten Islands', country: 'Norway', category: 'Nature',
    lat: 67.9458, lon: 13.133, focus: '61% 45%',
    alt: 'Red fishing cabins line small islands beneath the sunlit mountains of Reinefjorden.',
    fact: 'For a thousand years, fishers here have dried cod in the sea breeze.',
    source: 'https://www.visitnorway.com/things-to-do/food-and-drink/stockfish/', sourceName: 'Visit Norway',
  },
  {
    id: 'petra', name: 'Petra', country: 'Jordan', category: 'Culture',
    lat: 30.3378, lon: 35.4311, focus: '49% 48%',
    alt: 'The columns of the Monastery carved into the sandstone cliffs at Petra.',
    fact: 'Treasure hunters shot at the Treasury’s stone urn, hoping to find gold.',
    source: 'https://www.visitpetra.jo/en/Location/2', sourceName: 'Visit Petra',
  },
  {
    id: 'faroe', name: 'Gásadalur', country: 'Faroe Islands', category: 'Hidden Gems',
    lat: 62.1122, lon: -7.4347, focus: '64% 50%',
    alt: 'Múlafossur waterfall drops from a grass-covered cliff below Gásadalur into the Atlantic.',
    fact: 'The village postman once crossed a mountain on foot three times a week.',
    source: 'https://visitfaroeislands.com/dk/whatson/places/place/gasadalur0?lang=en', sourceName: 'Visit Faroe Islands',
  },
  {
    id: 'uyuni', name: 'Salar de Uyuni', country: 'Bolivia', category: 'Hidden Gems',
    lat: -20.1338, lon: -67.4891, focus: '44% 50%',
    alt: 'A lone figure is reflected in a sheet of water on Bolivia’s salt flats.',
    fact: 'Scientists use this level salt flat to calibrate satellite altimeters.',
    source: 'https://science.nasa.gov/earth/earth-observatory/lithium-harvesting-at-salar-de-uyuni-144976/', sourceName: 'NASA Earth Observatory',
  },
  {
    id: 'angkor', name: 'Angkor Wat', country: 'Cambodia', category: 'Culture',
    lat: 13.4125, lon: 103.8667, focus: '47% 50%',
    alt: 'The towers of Angkor Wat rising above a canopy of trees at golden hour.',
    fact: 'Unlike most Hindu temples, Angkor Wat faces west.',
    source: 'https://apsaraauthority.gov.kh/2021/06/14/angkor-wat/', sourceName: 'APSARA National Authority',
  },
  {
    id: 'socotra', name: 'Socotra', country: 'Yemen', category: 'Hidden Gems',
    lat: 12.51, lon: 53.92, focus: '45% 55%',
    alt: 'White sand slopes toward turquoise water on the coast of Socotra.',
    fact: 'Violin makers once used red resin from Socotra’s dragon’s blood trees as varnish.',
    source: 'https://stories.rbge.org.uk/archives/25866', sourceName: 'Royal Botanic Garden Edinburgh',
  },
  {
    id: 'moraine', name: 'Moraine Lake', country: 'Canada', category: 'Nature',
    lat: 51.3225, lon: -116.1856, focus: '62% 50%',
    alt: 'Bright mountain peaks reflected in the blue waters of Moraine Lake.',
    fact: 'This view once appeared on the back of Canada’s twenty-dollar bill.',
    source: 'https://www.bankofcanadamuseum.ca/complete-bank-note-series/1969-1979-scenes-canada-series/scenes-canada-series-20-dollars/', sourceName: 'Bank of Canada Museum',
  },
  {
    id: 'santorini', name: 'Santorini', country: 'Greece', category: 'Culture',
    lat: 36.4667, lon: 25.3667, focus: '74% 47%',
    alt: 'Blue domes and whitewashed walls on the cliffs of Oia overlooking the Aegean.',
    fact: 'Growers weave vines into baskets to shelter grapes from the wind.',
    source: 'https://www.visitgreece.gr/en/experiences/gastronomy/greek-wines/santorini-winemaking', sourceName: 'Visit Greece',
  },
  {
    id: 'sossusvlei', name: 'Sossusvlei', country: 'Namibia', category: 'Nature',
    lat: -24.7398, lon: 15.2877, focus: '57% 55%',
    alt: 'Sun and shade divide a towering orange dune in the Namib Desert.',
    fact: 'Iron oxide gives these dunes the same red hue as rust.',
    source: 'https://www.usgs.gov/media/images/landsat-image-star-dunes-sossusvlei-namibia', sourceName: 'U.S. Geological Survey',
  },
  {
    id: 'cappadocia', name: 'Cappadocia', country: 'Türkiye', category: 'Hidden Gems',
    lat: 38.6431, lon: 34.8289, focus: '48% 50%',
    alt: 'Striped balloons above the sculpted rock formations of Cappadocia.',
    fact: 'Farmers carved pigeon houses into the cliffs to collect droppings for fertiliser.',
    source: 'https://goturkiye.com/central/touch', sourceName: 'Go Türkiye',
  },
].map(place => ({...place, photo: credits[place.id]}))

export function coordinates({lat,lon}) {
  return Math.abs(lat).toFixed(4) + '° ' + (lat < 0 ? 'S' : 'N') + ', ' +
    Math.abs(lon).toFixed(4) + '° ' + (lon < 0 ? 'W' : 'E')
}

export const imagePath = (place, width = 320) => '/photographs/' + place.id + '-' + width + '.webp'
