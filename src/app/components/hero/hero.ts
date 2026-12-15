import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

export interface HeroAction {
  label: string;
  routerLink?: string;
  fragment?: string;
  href?: string;
  icon?: string;
}

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [RouterLink, LucideDynamicIcon],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  readonly eyebrow = input<string>('');
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly backgroundImage = input.required<string>();
  readonly mediaType = input<'image' | 'video'>('image');
  readonly imageAlt = input<string>('Unleash Syndicates badminton event arena');
  readonly variant = input<'home' | 'subpage'>('subpage');
  readonly primaryAction = input<HeroAction | null>(null);
  readonly secondaryAction = input<HeroAction | null>(null);
}
