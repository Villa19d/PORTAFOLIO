export const ABOUT_BENTO_GRID_CLASSES =
  'mx-auto grid w-full grid-cols-1 auto-rows-[minmax(var(--bento-row),auto)] gap-4 sm:grid-cols-2 md:grid-cols-4';

export const ABOUT_BENTO_TILE_CLASSES = {
  intro: 'sm:col-span-2 md:col-span-4 lg:col-span-2 lg:row-span-2',
  stack: 'sm:col-span-2 md:col-span-4 lg:col-span-2 lg:row-span-2',
  location: 'md:col-span-2 lg:col-span-1',
  hobbies: 'md:col-span-2 lg:col-span-1',
  currently: 'sm:col-span-2 md:col-span-4 lg:col-span-2',
  cv: 'sm:col-span-2 md:col-span-1',
  links: 'sm:col-span-2 md:col-span-3',
  world: 'sm:col-span-2 md:col-span-4 lg:row-span-2',
} as const;
