import homeIcon from "../../assets/images/home.png";
import naturalDiamondIcon from "../../assets/images/naturaldiamond.png";
import labDiamondIcon from "../../assets/images/labgrowndiamond.png";
import bookmarkIcon from "../../assets/images/bookmark_check.png";
import heartIcon from "../../assets/images/favourite.png";
import requestIcon from "../../assets/images/assignment.png";
import historyIcon from "../../assets/images/history.png";
import logout from "../../assets/images/logout.png";

export interface UserNavItem {
  label: string;
  path: string;
  icon: string;
}

export const userNav: UserNavItem[] = [
  {
    label: "Home",
    path: "user/dashboard",
    icon: homeIcon,
  },
  {
    label: "Natural Diamonds",
    path: "/user/natural-diamonds",
    icon: naturalDiamondIcon,
  },
  {
    label: "Lab-grown Diamonds",
    path: "/user/lab-diamonds",
    icon: labDiamondIcon,
  },
  {
    label: "Saved Searches",
    path: "/user/saved-searches",
    icon: bookmarkIcon,
  },
  {
    label: "Favourites",
    path: "/user/favourites",
    icon: heartIcon,
  },
  {
    label: "Inquiry",
    path: "/user/inquiry",
    icon: requestIcon,
  },
  {
    label: "Order History",
    path: "/user/orders",
    icon: historyIcon,
  },
  {
    label: "Logout",
    path: "/logout",
    icon: logout,
  }
];