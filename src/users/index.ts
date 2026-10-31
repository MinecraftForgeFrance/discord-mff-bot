import { UsersManager, DiscAccess } from './UsersManager.js';

export { UsersManager, DiscAccess };
export const usersManager = new UsersManager(new DiscAccess());
