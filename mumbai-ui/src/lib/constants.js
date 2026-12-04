
import { Car, Train } from "lucide-react";

export const TRANSPORT = {
  train_auto: {
    label: "Local train + auto",
    icon: Train,
  },
  direct_auto: {
    label: "Direct auto-rickshaw",
    icon: Car,
  },
  private_vehicle: {
    label: "Own car (fuel + toll estimate)",
    icon: Car,
  },
};

export const TRANSPORT_STRATEGIES = {
  cheapest: {
    label: "Cheapest option",
    description:
      "Compare train and auto where eligible, then select the lower-cost option.",
  },
  prefer_train: {
    label: "Prefer local train",
    description:
      "Choose train whenever a usable rail connection exists, even if it costs more.",
  },
  direct_auto: {
    label: "Direct auto only",
    description:
      "Skip rail comparisons and use direct auto for every itinerary leg.",
  },
};

export const TILES = {
  Light: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  Dark: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
};

export const MAP_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
