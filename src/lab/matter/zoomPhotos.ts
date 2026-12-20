import type { ReferencePhoto } from '../referencePhoto'
import type { ZoomPartName } from './zoomScene'
import flake from './photos/flake.jpg'
import grapheneHoneycomb from './photos/graphene-honeycomb.jpg'
import grapheneSheets from './photos/graphene-sheets-tem.jpg'
import graphiteAtoms from './photos/graphite-atoms.jpg'
import graphiteSpeck from './photos/graphite-speck.jpg'
import paperFibres from './photos/paper-fibres.jpg'
import pencil from './photos/pencil.jpg'
import pencilScribble from './photos/pencil-scribble.jpg'

const COMMONS = 'https://commons.wikimedia.org/wiki/File:'

const atoms: ReferencePhoto = {
  url: graphiteAtoms,
  caption: 'Graphite atoms under a scanning tunnelling microscope (bar: 0.5 nm)',
  author: 'Frank Trixler, LMU München',
  licence: 'Public domain',
  source: `${COMMONS}Graphite_ambient_STM.jpg`,
}

// The smear and the flake's edge share it: stacked flakes from a pencil mark, edges and all.
const speck: ReferencePhoto = {
  url: graphiteSpeck,
  caption: 'Graphite flakes from a pencil mark, under an electron microscope (bar: 1 µm)',
  author: 'Дагесян Саркис Арменакович',
  licence: 'CC BY-SA 4.0',
  source: `${COMMONS}Graphite_Pencil.JPG`,
}

export const ZOOM_PHOTOS: Partial<Record<ZoomPartName, ReferencePhoto>> = {
  paper: {
    url: pencilScribble,
    caption: 'A pencil line on paper',
    author: 'Revital Salomon',
    licence: 'CC BY-SA 4.0',
    source: `${COMMONS}Pencil_scribbling_on_paper.JPG`,
  },
  pencil: {
    url: pencil,
    caption: 'A pencil point',
    author: 'TJ Cosgrove',
    licence: 'CC BY-SA 4.0',
    source: `${COMMONS}Pencil_Tip_Macro.jpg`,
  },
  fibres: {
    url: paperFibres,
    caption: 'Office paper under an electron microscope, 100 µm across',
    author: 'Pavel Somov',
    licence: 'CC BY 4.0',
    source: `${COMMONS}Office_paper_FOV_100.png`,
  },
  smear: speck,
  flake: {
    url: flake,
    caption: 'Natural flake graphite',
    author: '2x910',
    licence: 'CC BY-SA 4.0',
    source: `${COMMONS}Flake_graphite.png`,
  },
  edge: speck,
  layers: {
    url: grapheneSheets,
    caption: 'Stacked graphene sheets under a transmission electron microscope (bar: 0.2 µm)',
    author: 'Mahmoud Fathy, Th. Abdel Moghny, Mahmoud Ahmed Mousa, Abdel-Hameed A-A. El-Bellihi, Ahmed E. Awadallah',
    licence: 'CC BY 4.0',
    source: `${COMMONS}Fig12-HR-TEM-of-graphene-sheets.jpg`,
  },
  atom: atoms,
  fork: {
    url: grapheneHoneycomb,
    caption: 'Carbon atoms in graphene under an atomic force microscope (bar: 0.5 nm)',
    author: 'AFM real',
    licence: 'CC0',
    source: `${COMMONS}Carbon_atoms_in_graphene.jpg`,
  },
  carbon: atoms,
}
