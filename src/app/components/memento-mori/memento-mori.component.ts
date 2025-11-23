import { Component, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Quote {
  text: string;
  author: string;
}

@Component({
  standalone: true,
  selector: 'app-memento-mori',
  imports: [FormsModule],
  templateUrl: './memento-mori.component.html',
  styleUrls: ['./memento-mori.component.scss'],
})
export class MementoMoriComponent implements OnDestroy {
  birthDateStr = '';
  lifeExpectancy = 90;
  weeksPerYear = 52;

  weeksLived = 0;        // valeur finale
  animatedWeeks = 0;     // valeur utilisée pour l'affichage
  rows: number[] = [];
  cols: number[] = [];

  displayGrid = false;
  private animationId: any = null;

  quote: Quote | null = null;

  private quotes: Quote[] = [
    {
      text: 'Tu dois vivre dans le présent, te lancer au-devant de chaque vague, trouver ton éternité à chaque instant.',
      author: 'Henry David Thoreau',
    },
    {
      text: 'Ce n\'est pas parce que la vie est courte qu\'elle est belle, c\'est parce qu\'elle est belle qu\'elle nous paraît courte.',
      author: 'Anonyme',
    },
    {
      text: 'Vis comme si tu devais mourir demain. Apprends comme si tu devais vivre toujours.',
      author: 'Mahatma Gandhi',
    },
    {
      text: 'On a deux vies, et la deuxième commence quand on se rend compte qu\'on n\'en a qu\'une.',
      author: 'Confucius',
    },
  ];

  constructor() {
    this.initGrid();
  }

  ngOnDestroy(): void {
    this.clearAnimation();
  }

  private initGrid(): void {
    this.rows = Array.from({ length: this.lifeExpectancy }, (_, i) => i);
    this.cols = Array.from({ length: this.weeksPerYear }, (_, i) => i);
  }

  private calculateWeeks(): void {
    if (!this.birthDateStr) {
      this.weeksLived = 0;
      return;
    }

    const birthDate = new Date(this.birthDateStr);
    const today = new Date();

    const diffMs = today.getTime() - birthDate.getTime();
    const weekMs = 1000 * 60 * 60 * 24 * 7;

    const totalWeeks = this.lifeExpectancy * this.weeksPerYear;
    const weeks = Math.floor(diffMs / weekMs);

    this.weeksLived = Math.max(0, Math.min(weeks, totalWeeks));
  }

  confirmBirthDate(): void {
    if (!this.birthDateStr) {
      return;
    }

    this.calculateWeeks();
    this.displayGrid = true;
    this.pickRandomQuote();
    this.startAnimation();
  }

  changeBirthDate(): void {
    // pour le cas où tu modifies la date après coup
    this.calculateWeeks();
    this.startAnimation();
  }

  private startAnimation(): void {
    this.clearAnimation();

    this.animatedWeeks = 0;

    if (this.weeksLived === 0) {
      return;
    }

    // vitesse : plus il y a de semaines, plus on incrémente par "paquets"
    const step = Math.max(1, Math.floor(this.weeksLived / 400)); // ajuste si tu veux
    const interval = 10; // ms

    this.animationId = setInterval(() => {
      this.animatedWeeks += step;

      if (this.animatedWeeks >= this.weeksLived) {
        this.animatedWeeks = this.weeksLived;
        this.clearAnimation();
      }
    }, interval);
  }

  private clearAnimation(): void {
    if (this.animationId) {
      clearInterval(this.animationId);
      this.animationId = null;
    }
  }

  private pickRandomQuote(): void {
    const index = Math.floor(Math.random() * this.quotes.length);
    this.quote = this.quotes[index];
  }

  isWeekLived(yearIndex: number, weekIndex: number): boolean {
    const index = yearIndex * this.weeksPerYear + weekIndex;
    return index < this.animatedWeeks;
  }

  shouldShowYearLabel(yearIndex: number): boolean {
    const yearNumber = yearIndex + 1;
    return yearNumber === 1 || yearNumber % 5 === 0;
  }

  get progressPercent(): number {
    const totalWeeks = this.lifeExpectancy * this.weeksPerYear;
    if (totalWeeks === 0) {
      return 0;
    }
    return Math.round((this.weeksLived / totalWeeks) * 100);
  }
}
