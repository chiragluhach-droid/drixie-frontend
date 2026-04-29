export interface CommunityGroup {
  id: number;
  title: string;
  description: string;
  members: number;
  openings: number;
  profileImage: any; // Image source type
}

// TODO: Replace with API call to fetch real community groups
// API endpoint: GET /user/community/groups
export const communityGroups: CommunityGroup[] = [
  {
    id: 1,
    title: "DSA Daily Grind: Tough problems, group discussions, and consistent coding",
    description: "Join the grind! This group is for those who want to build serious muscle in Data Structures & Algorithms.",
    members: 20,
    openings: 5,
    profileImage: require('../assets/images/profile-avatar.png'),
  },
  {
    id: 2,
    title: "DSA Daily Grind: Tough problems, group discussions, and consistent coding",
    description: "Join the grind! This group is for those who want to build serious muscle in Data Structures & Algorithms.",
    members: 20,
    openings: 5,
    profileImage: require('../assets/images/profile-avatar.png'),
  },
  {
    id: 3,
    title: "DSA Daily Grind: Tough problems, group discussions, and consistent coding",
    description: "Join the grind! This group is for those who want to build serious muscle in Data Structures & Algorithms.",
    members: 20,
    openings: 5,
    profileImage: require('../assets/images/profile-avatar.png'),
  },
];
