// Wikimedia Commons sample interiors, not photographs of the actual TAVRENO rooms.
// Keep the author/license credit visible until verified restaurant photography replaces them.
export const roomDetails: Record<string, { description: string; image?: string; credit?: string; source?: string }> = {
  MAIN_HALL: {
    description: 'Kundalik tashriflar uchun nafis va shinam muhit.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Restaurant_interior%2C_Paris.jpg?width=1200',
    credit: 'Gerda Arendt · CC0 1.0',
    source: 'https://commons.wikimedia.org/wiki/File:Restaurant_interior,_Paris.jpg',
  },
  VIP_ROOM: {
    description: 'Maxsus uchrashuvlar va yaqin davralar uchun xususiy muhit.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Michelin_two-starred_Shang_Palace_grand_private_dining_room.jpg?width=1200',
    credit: 'Ksl.communications · CC BY-SA',
    source: 'https://commons.wikimedia.org/wiki/File:Michelin_two-starred_Shang_Palace_grand_private_dining_room.jpg',
  },
  BANQUET_HALL: {
    description: 'Bayramlar va alohida tadbirlar uchun muhit.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Elegantly_Set_Dining_Room_with_Ornate_Ceiling_and_Gold_Chairs_%2855245484291%29.jpg?width=1200',
    credit: 'Michael Gaylard · CC BY',
    source: 'https://commons.wikimedia.org/wiki/File:Elegantly_Set_Dining_Room_with_Ornate_Ceiling_and_Gold_Chairs_(55245484291).jpg',
  },
};
