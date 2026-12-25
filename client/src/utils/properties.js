import { IoFlashOutline } from "react-icons/io5";
import { MdOutlineSecurity } from "react-icons/md";
import { FaHandshakeSimple } from "react-icons/fa6";
import pass from "../assets/images/newpass.jpg";
import newpass from "../assets/images/p.jpg";
import line from "../assets/images/v.png";

export const reasons = [
  {
    id: 1,
    icons: IoFlashOutline,
    title: "Fast & Easy Process",
    text: "From searching to listing, everything is designed to be simple, quick, and hassle-free.",
  },
  {
    id: 2,
    icons: FaHandshakeSimple,
    title: "Direct Communication",
    text: "Connect instantly with landlords, buyers, or sellers without delays or middlemen.",
  },
  {
    id: 3,
    icons: MdOutlineSecurity,
    title: "Verified Listings",
    text: "Every property goes through a verification process to ensure you're browsing genuine, up-to-date listings.",
  },
];

export const testimonials = [
  {
    id: 1,
    position: "Renter",
    image: pass,
    title: "Ibrahim Moshood",
    text: "Finding a place used to be stressful, but Vista Realty made it effortless. I browsed verified listings, scheduled a visit, and moved in within days.",
    line,
  },
  {
    id: 2,
    position: "Renter",
    image: newpass,
    title: "Olabode Shodipe",
    line,
    text: "The filters and transparent pricing saved me weeks of house hunting in Lagos. Every photo matched the apartment in person.",
  },
  {
    id: 3,
    position: "Home Buyer",
    image: pass,
    title: "Shina Martins",
    line,
    text: "Saving my favorite homes and comparing specs side by side made buying our family house smooth and completely stress-free.",
  },
];
