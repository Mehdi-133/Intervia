const roleHomePaths = {
  client: '/client',
  technician: '/technician',
};

export function getRoleHome(role) {
  return roleHomePaths[role] || '/';
}
