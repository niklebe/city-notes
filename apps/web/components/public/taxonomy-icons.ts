// @feature Public Visual Design (public-visual-design)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Owner Dashboard (owner-dashboard)
// One Lucide icon for every Category, Origin and Attribute of the Taxonomy. The records are typed by
// the Taxonomy ids, so a new id without an icon fails the typecheck; an id read from data that is
// not in the Taxonomy (an old row) falls back to `CircleHelp`.
import {
  Accessibility,
  ArrowLeftRight,
  Ban,
  Building,
  Cable,
  Car,
  CarFront,
  CircleDashed,
  CircleEllipsis,
  CircleHelp,
  Droplet,
  Droplets,
  Footprints,
  Grid3x3,
  Hammer,
  HardHat,
  Hourglass,
  Landmark,
  LightbulbOff,
  Moon,
  Armchair,
  PersonStanding,
  Puzzle,
  Route,
  SprayCan,
  Split,
  Trash,
  Trash2,
  TrafficCone,
  TreeDeciduous,
  TriangleAlert,
  UserX,
  Wrench,
  type LucideIcon,
  type LucideProps,
} from 'lucide-react';
import { createElement } from 'react';
import type { AttributeId, Category, Origin } from '@city-notes/core/taxonomy';

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  pothole: CircleDashed,
  'broken-pavement': Grid3x3,
  'broken-street-furniture': Armchair,
  'broken-lighting': LightbulbOff,
  'drainage-flooding': Droplets,
  'garbage-overflow': Trash2,
  'dilapidated-building': Building,
  'vegetation-obstruction': TreeDeciduous,
  'exposed-utilities': Cable,
  'bad-parking': CarFront,
  'blocked-sidewalk': Ban,
  'illegal-dumping': Trash,
  'graffiti-vandalism': SprayCan,
  'city-obstruction': TrafficCone,
  'leftover-hazard': TriangleAlert,
  'botched-repair': Wrench,
  'unfinished-works': Hammer,
  'accessibility-failure': Accessibility,
  'hostile-crossing': PersonStanding,
  'design-absurdity': Puzzle,
  other: CircleEllipsis,
  unclassifiable: CircleHelp,
};

export const ORIGIN_ICONS: Record<Origin, LucideIcon> = {
  neglect: Hourglass,
  misuse: UserX,
  'municipal-made': Landmark,
};

export const ATTRIBUTE_ICONS: Record<AttributeId, LucideIcon> = {
  'on-sidewalk': Footprints,
  'on-roadway': Route,
  'at-crossing': ArrowLeftRight,
  'blocks-wheelchair-or-pram': Accessibility,
  'forces-walking-on-road': Split,
  'vehicle-involved': Car,
  'standing-water': Droplet,
  'active-worksite': HardHat,
  'night-photo': Moon,
};

export const categoryIcon = (id: string | null | undefined): LucideIcon =>
  (id && (CATEGORY_ICONS as Record<string, LucideIcon>)[id]) || CircleHelp;
export const originIcon = (id: string | null | undefined): LucideIcon =>
  (id && (ORIGIN_ICONS as Record<string, LucideIcon>)[id]) || CircleHelp;
export const attributeIcon = (id: string): LucideIcon =>
  (ATTRIBUTE_ICONS as Record<string, LucideIcon>)[id] ?? CircleHelp;

/** Components for use in markup (an icon looked up in render would be a component created in render). */
export const CategoryIcon = ({ of, ...props }: { of: string | null | undefined } & LucideProps) =>
  createElement(categoryIcon(of), props);
export const OriginIcon = ({ of, ...props }: { of: string | null | undefined } & LucideProps) =>
  createElement(originIcon(of), props);
export const AttributeIcon = ({ of, ...props }: { of: string } & LucideProps) =>
  createElement(attributeIcon(of), props);
