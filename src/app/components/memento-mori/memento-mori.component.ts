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
  // UI state
  showCalendar = false;

  // Inputs
  birthDateStr = '';
  lifeExpectancy = 80; // valeur par défaut plus réaliste
  weeksPerYear = 52;

  // Calculated
  weeksLived = 0;
  animatedWeeks = 0;
  rows: number[] = [];
  cols: number[] = [];

  private animationId: number | null = null;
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
    {
      text: 'La mort n\'est pas l\'opposé de la vie, mais une part intime de celle-ci.',
      author: 'Haruki Murakami',
    },
    {
      text: 'Le temps ne nous est pas donné, il nous est prêté.',
      author: 'Antoine de Saint-Exupéry',
    },
    {
      text: 'Rappelle-toi que tu vas mourir, et tout devient plus simple.',
      author: 'Inspiré du stoïcisme',
    },
    {
      text: 'Chaque journée est une vie entière en miniature.',
      author: 'Sénèque',
    },
  ];


  constructor() {
    this.initGrid();
    this.pickRandomQuote();
  }

  ngOnDestroy(): void {
    this.clearAnimation();
  }

  onDateInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.value.length > 10) {
      input.value = input.value.slice(0, 10);
      this.birthDateStr = input.value;
    }
    const match = input.value.match(/^(\d{5,})/);
    if (match) {
      input.value = input.value.replace(/^(\d{4})\d+/, '$1');
      this.birthDateStr = input.value;
    }
  }

  private initGrid(): void {
    this.rows = Array.from({ length: this.lifeExpectancy }, (_, i) => i);
    this.cols = Array.from({ length: this.weeksPerYear }, (_, i) => i);
  }

  startCalendar(): void {
    if (!this.birthDateStr || !this.lifeExpectancy || this.lifeExpectancy < 10) return;
    this.initGrid();
    this.calculateWeeks();
    this.pickRandomQuote();
    this.animatedWeeks = 0;
    this.showCalendar = true;
    setTimeout(() => this.startAnimation(), 300);
  }

  private calculateWeeks(): void {
    if (!this.birthDateStr) {
      this.weeksLived = 0;
      this.animatedWeeks = 0;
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


  private animationTimeout: any = null;

  confirmBirthDate(): void {
    this.startCalendar();
  }

  reset(): void {
    this.showCalendar = false;
    this.animatedWeeks = 0;
    this.weeksLived = 0;
    this.birthDateStr = '';
    this.lifeExpectancy = 80;
  }

  private startAnimation(): void {
    const startValue = this.animatedWeeks;
    const endValue = this.weeksLived;
    this.clearAnimation();
    if (endValue === 0) {
      this.animatedWeeks = 0;
      return;
    }
    // Si la grille est très grande, saute l’animation
    if (this.lifeExpectancy * this.weeksPerYear > 5200) {
      this.animatedWeeks = endValue;
      return;
    }
    const distance = Math.abs(endValue - startValue);
    const duration = Math.min(500, Math.max(120, distance * 0.08));
    const startTime = performance.now();
    const ease = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    let lastFrame = 0;
    const animate = (currentTime: number) => {
      if (currentTime - lastFrame < 36) {
        this.animationId = requestAnimationFrame(animate);
        return;
      }
      lastFrame = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = ease(progress);
      this.animatedWeeks = Math.round(startValue + (endValue - startValue) * easedProgress);
      if (progress >= 1) {
        this.animatedWeeks = endValue;
        this.clearAnimation();
        return;
      }
      this.animationId = requestAnimationFrame(animate);
    };
    this.animationId = requestAnimationFrame(animate);
  }

  private clearAnimation(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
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
