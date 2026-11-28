import type { MenuData } from '../types/menu';

const snapshots = import.meta.glob<MenuData>('./sofra-menu.json', {
  eager: true,
  import: 'default',
});

export const importedMenu: MenuData | undefined = snapshots['./sofra-menu.json'];

const testSnapshots = import.meta.env.VITE_ODDMENU_TEST_PREVIEW === '1'
  ? import.meta.glob<MenuData>('./oddmenu-test-menu.json', { eager: true, import: 'default' })
  : {};

export const testMenu: MenuData | undefined = testSnapshots['./oddmenu-test-menu.json'];
