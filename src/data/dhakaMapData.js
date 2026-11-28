// Normalized street-network graph modeled on central Dhaka (BUET / Polashi -> Shahbagh -> Dhanmondi -> Hatirjheel -> Gulshan)
// Coordinates [x, y] are normalized 0..1 within the bounding box (lon 90.355..90.425, lat 23.715..23.795)
export const CITY_NODES = [
  // South / Old Dhaka & BUET / Polashi
  { id: 0, name: 'Azimpur', x: 0.24, y: 0.88 },
  { id: 1, name: 'Lalbagh', x: 0.16, y: 0.90 },
  { id: 2, name: 'BUET / Polashi', x: 0.30, y: 0.84 },
  { id: 3, name: 'Dhaka Medical', x: 0.36, y: 0.83 },
  { id: 4, name: 'Chankharpul', x: 0.41, y: 0.87 },
  { id: 5, name: 'Gulistan', x: 0.49, y: 0.85 },
  { id: 6, name: 'Motijheel', x: 0.58, y: 0.83 },
  { id: 7, name: 'Kamalapur', x: 0.65, y: 0.80 },
  { id: 8, name: 'Sadarghat', x: 0.46, y: 0.94 },
  { id: 9, name: 'Jatrabari', x: 0.72, y: 0.91 },

  // Nilkhet / New Market / Shahbagh / Ramna
  { id: 10, name: 'Nilkhet', x: 0.27, y: 0.78 },
  { id: 11, name: 'TSC / DU', x: 0.34, y: 0.77 },
  { id: 12, name: 'Shahbagh', x: 0.38, y: 0.71 },
  { id: 13, name: 'Matsya Bhaban', x: 0.44, y: 0.73 },
  { id: 14, name: 'Kakrail', x: 0.50, y: 0.72 },
  { id: 15, name: 'Shantinagar', x: 0.56, y: 0.71 },
  { id: 16, name: 'Malibagh', x: 0.63, y: 0.68 },
  { id: 17, name: 'Khilgaon', x: 0.74, y: 0.70 },

  // Dhanmondi / Science Lab / Elephant Rd
  { id: 18, name: 'Science Lab', x: 0.25, y: 0.72 },
  { id: 19, name: 'Katabon', x: 0.31, y: 0.72 },
  { id: 20, name: 'Jigatola', x: 0.16, y: 0.73 },
  { id: 21, name: 'Dhanmondi 15', x: 0.14, y: 0.66 },
  { id: 22, name: 'Kalabagan', x: 0.23, y: 0.64 },
  { id: 23, name: 'Dhanmondi 27', x: 0.18, y: 0.58 },
  { id: 24, name: 'Dhanmondi 32', x: 0.22, y: 0.55 },
  { id: 25, name: 'Shankar', x: 0.11, y: 0.61 },
  { id: 26, name: 'Mohammadpur', x: 0.08, y: 0.49 },
  { id: 27, name: 'Asad Gate', x: 0.16, y: 0.47 },

  // Bangla Motor / Karwan Bazar / Moghbazar
  { id: 28, name: 'Bangla Motor', x: 0.39, y: 0.63 },
  { id: 29, name: 'Moghbazar', x: 0.50, y: 0.62 },
  { id: 30, name: 'Mouchak', x: 0.58, y: 0.63 },
  { id: 31, name: 'Rampura', x: 0.71, y: 0.56 },
  { id: 32, name: 'Banasree', x: 0.83, y: 0.60 },
  { id: 33, name: 'Panthapath', x: 0.29, y: 0.58 },
  { id: 34, name: 'Green Road', x: 0.31, y: 0.64 },
  { id: 35, name: 'Karwan Bazar', x: 0.37, y: 0.56 },
  { id: 36, name: 'Farmgate', x: 0.33, y: 0.50 },
  { id: 37, name: 'Khamarbari', x: 0.26, y: 0.47 },

  // Hatirjheel & Tejgaon
  { id: 38, name: 'Hatirjheel W', x: 0.45, y: 0.55 },
  { id: 39, name: 'Hatirjheel Mid', x: 0.54, y: 0.51 },
  { id: 40, name: 'Hatirjheel E', x: 0.63, y: 0.51 },
  { id: 41, name: 'Tejgaon Ind.', x: 0.44, y: 0.46 },
  { id: 42, name: 'Bijoy Sarani', x: 0.34, y: 0.42 },
  { id: 43, name: 'Agargaon', x: 0.22, y: 0.37 },
  { id: 44, name: 'Shyamoli', x: 0.11, y: 0.38 },
  { id: 45, name: 'Mirpur 10', x: 0.17, y: 0.20 },
  { id: 46, name: 'Shewrapara', x: 0.21, y: 0.28 },
  { id: 47, name: 'Kazipara', x: 0.20, y: 0.24 },

  // Mohakhali / Banani / Gulshan / Badda
  { id: 48, name: 'Jahangir Gate', x: 0.36, y: 0.36 },
  { id: 49, name: 'Mohakhali', x: 0.44, y: 0.34 },
  { id: 50, name: 'Gulshan 1', x: 0.58, y: 0.37 },
  { id: 51, name: 'Link Road', x: 0.66, y: 0.41 },
  { id: 52, name: 'Merul Badda', x: 0.74, y: 0.46 },
  { id: 53, name: 'Middle Badda', x: 0.76, y: 0.37 },
  { id: 54, name: 'Banani', x: 0.48, y: 0.24 },
  { id: 55, name: 'Kakoli', x: 0.44, y: 0.21 },
  { id: 56, name: 'Gulshan 2', x: 0.59, y: 0.24 },
  { id: 57, name: 'Natun Bazar', x: 0.73, y: 0.26 },
  { id: 58, name: 'Baridhara', x: 0.67, y: 0.20 },
  { id: 59, name: 'Bashundhara', x: 0.80, y: 0.17 },
  { id: 60, name: 'Kuril', x: 0.68, y: 0.11 },
  { id: 61, name: 'Cantonment', x: 0.34, y: 0.22 },
  { id: 62, name: 'Kalshi', x: 0.26, y: 0.12 },
  { id: 63, name: 'Airport Rd', x: 0.49, y: 0.12 },
];

// [nodeA, nodeB, isArterialHighway]
export const CITY_ROADS = [
  // Old Dhaka & BUET
  [1, 0, false], [0, 2, true], [2, 3, true], [3, 4, false], [4, 5, true],
  [5, 6, true], [6, 7, true], [4, 8, false], [5, 8, false], [8, 9, false],
  [6, 9, true], [7, 9, true], [0, 10, true], [2, 10, false], [2, 11, false],
  [3, 11, false], [10, 11, false],

  // Shahbagh / Ramna / Malibagh
  [10, 18, true], [11, 12, true], [12, 13, true], [13, 5, true], [13, 14, true],
  [14, 15, false], [15, 16, true], [16, 17, false], [17, 7, false], [6, 15, false],
  [12, 19, false], [19, 18, false], [19, 11, false],

  // Dhanmondi & Mirpur Rd
  [18, 20, false], [20, 21, false], [21, 22, false], [18, 22, true], [22, 24, true],
  [24, 23, false], [23, 21, false], [23, 25, false], [25, 26, true], [26, 27, true],
  [27, 24, true], [27, 37, true], [24, 33, false], [33, 34, false], [34, 18, false],
  [34, 22, false], [20, 0, false],

  // Kazi Nazrul Islam Ave (Shahbagh -> Bangla Motor -> Karwan Bazar -> Farmgate -> Bijoy Sarani -> Jahangir Gate -> Mohakhali -> Banani -> Airport)
  [12, 28, true], [28, 35, true], [35, 36, true], [36, 42, true], [42, 48, true],
  [48, 49, true], [49, 54, true], [54, 55, true], [55, 63, true], [63, 60, true],

  // Cross-city & Hatirjheel
  [28, 13, false], [28, 29, true], [29, 14, false], [29, 30, true], [30, 16, true],
  [30, 31, true], [31, 17, false], [31, 32, true], [33, 35, true], [35, 38, false],
  [29, 38, false], [38, 39, true], [39, 40, true], [40, 31, true], [39, 30, false],
  [38, 41, false], [41, 39, false], [41, 49, true], [41, 36, false], [36, 37, true],
  [37, 43, true], [42, 43, true], [43, 44, true], [44, 26, true], [43, 46, true],
  [46, 47, true], [47, 45, true], [45, 62, true], [62, 61, false], [61, 48, false],
  [61, 55, false],

  // Gulshan / Badda / Baridhara
  [49, 50, true], [50, 51, true], [51, 52, true], [52, 31, true], [52, 53, true],
  [53, 57, true], [50, 56, true], [54, 56, true], [56, 58, true], [58, 57, true],
  [57, 59, true], [59, 60, true], [58, 60, false], [56, 63, false], [51, 40, false],
  [50, 39, false], [53, 51, false],
];
