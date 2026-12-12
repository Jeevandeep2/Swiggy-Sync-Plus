import { useState } from 'react';
import { Calendar, Target, Flame, Dumbbell, Heart, Zap, Leaf, ArrowRight, Sparkles, X, Clock, ChevronDown } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { cn } from '../utils/cn';
import type { MealPlan, HealthGoal, DietaryRestriction } from '../types';

const healthGoals: { value: HealthGoal; label: string; icon: React.ReactNode; description: string }[] = [
  { value: 'weight_loss', label: 'Weight Loss', icon: <Flame className="w-5 h-5" />, description: 'Calorie deficit, high protein, fiber-rich meals' },
  { value: 'muscle_gain', label: 'Muscle Gain', icon: <Dumbbell className="w-5 h-5" />, description: 'High protein, complex carbs, nutrient timing' },
  { value: 'maintenance', label: 'Maintenance', icon: <Target className="w-5 h-5" />, description: 'Balanced macros, sustainable eating habits' },
  { value: 'energy_boost', label: 'Energy Boost', icon: <Zap className="w-5 h-5" />, description: 'Low glycemic, iron-rich, B-vitamin focused' },
  { value: 'heart_health', label: 'Heart Health', icon: <Heart className="w-5 h-5" />, description: 'Low sodium, omega-3 rich, fiber heavy' },
  { value: 'diabetes_friendly', label: 'Diabetes Friendly', icon: <Leaf className="w-5 h-5" />, description: 'Low carb, high fiber, controlled portions' },
];

const dietaryRestrictions: { value: DietaryRestriction; label: string; icon: React.ReactNode }[] = [
  { value: 'vegetarian', label: 'Vegetarian', icon: <Leaf className="w-4 h-4" /> },
  { value: 'vegan', label: 'Vegan', icon: <Sparkles className="w-4 h-4" /> },
  { value: 'gluten_free', label: 'Gluten Free', icon: <Target className="w-4 h-4" /> },
  { value: 'dairy_free', label: 'Dairy Free', icon: <Leaf className="w-4 h-4" /> },
  { value: 'keto', label: 'Keto', icon: <Flame className="w-4 h-4" /> },
  { value: 'paleo', label: 'Paleo', icon: <Dumbbell className="w-4 h-4" /> },
  { value: 'halal', label: 'Halal', icon: <Heart className="w-4 h-4" /> },
  { value: 'jain', label: 'Jain', icon: <Sparkles className="w-4 h-4" /> },
];

const mockMealPlan: MealPlan = {
  id: 'mp-1',
  userId: 'user-1',
  name: 'Weekly Weight Loss Plan',
  goal: 'weight_loss',
  dietaryRestrictions: ['vegetarian'],
  dailyCalories: 1800,
  macroSplit: { protein: 30, carbs: 40, fat: 30 },
  meals: [
    {
      day: 0,
      mealType: 'breakfast',
      items: [
        { menuItemId: 'm1', quantity: 1 },
        { menuItemId: 'm14', quantity: 1 },
      ],
      totalCalories: 395,
      macros: { protein: 9, carbs: 51, fat: 14 },
    },
    {
      day: 0,
      mealType: 'lunch',
      items: [
        { menuItemId: 'm6', quantity: 1 },
      ],
      totalCalories: 420,
      macros: { protein: 12, carbs: 55, fat: 15 },
    },
    {
      day: 0,
      mealType: 'snack',
      items: [
        { menuItemId: 'm15', quantity: 1 },
      ],
      totalCalories: 35,
      macros: { protein: 1, carbs: 5, fat: 1 },
    },
    {
      day: 0,
      mealType: 'dinner',
      items: [
        { menuItemId: 'm8', quantity: 1 },
        { menuItemId: 'm18', quantity: 1 },
      ],
      totalCalories: 500,
      macros: { protein: 12, carbs: 70, fat: 18 },
    },
  ],
  generatedAt: new Date(),
  validUntil: new Date(Date.now() + 7 * 86400000),
};

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const mealTypes = ['breakfast', 'lunch', 'snack', 'dinner'] as const;
const mealLabels = { breakfast: 'Breakfast', lunch: 'Lunch', snack: 'Snack', dinner: 'Dinner' };

export function MealPlannerPage() {
  const [activeTab, setActiveTab] = useState<'plan' | 'generate' | 'history'>('plan');
  const [selectedGoal, setSelectedGoal] = useState<HealthGoal>('weight_loss');
  const [selectedRestrictions, setSelectedRestrictions] = useState<DietaryRestriction[]>(['vegetarian']);
  const [dailyCalories, setDailyCalories] = useState(1800);
  const [expandedDays, setExpandedDays] = useState<Set<number>>(new Set([0]));
  const [showGenerateModal, setShowGenerateModal] = useState(false);

  const plan = mockMealPlan;
  const dailyTotal = plan.meals
    .filter(m => m.day === 0)
    .reduce((sum, m) => sum + m.totalCalories, 0);

  const toggleRestriction = (restriction: DietaryRestriction) => {
    setSelectedRestrictions(prev => prev.includes(restriction)
      ? prev.filter(r => r !== restriction)
      : [...prev, restriction]
    );
  };

  const toggleDay = (day: number) => {
    setExpandedDays(prev => {
      const next = new Set(prev);
      if (next.has(day)) next.delete(day);
      else next.add(day);
      return next;
    });
  };

  return (
    <div className="container-page py-4">
      {/* Header */}
      <div className="mb-6">
        <h1 className="heading-2 mb-2">AI Meal Planner</h1>
        <p className="text-text-secondary">Personalized nutrition plans based on your goals, preferences, and dietary needs</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-surface-2 p-1 rounded-xl">
        {[
          { id: 'plan', label: 'My Plan', icon: Calendar },
          { id: 'generate', label: 'Generate New', icon: Sparkles },
          { id: 'history', label: 'History', icon: Clock },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
                activeTab === tab.id
                  ? 'bg-surface-0 text-brand-500 shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              )}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Current Plan Tab */}
      {activeTab === 'plan' && (
        <div className="space-y-6">
          {/* Plan Overview */}
          <Card className="p-4 bg-brand-50 border-brand-200">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-brand-100 flex items-center justify-center">
                  <Flame className="w-6 h-6 text-brand-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-brand-900">{plan.name}</h3>
                  <p className="text-sm text-brand-700">{plan.dailyCalories} kcal/day • {plan.macroSplit.protein}P/{plan.macroSplit.carbs}C/{plan.macroSplit.fat}F</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {plan.dietaryRestrictions.map(r => (
                  <Badge key={r} variant="primary" size="sm" dot>{r}</Badge>
                ))}
                <Button variant="outline" size="sm" onClick={() => setShowGenerateModal(true)}>
                  <Sparkles className="w-4 h-4" />
                  Regenerate
                </Button>
              </div>
            </div>
          </Card>

          {/* Macro Summary */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[
              { label: 'Calories', value: `${dailyTotal}/${plan.dailyCalories}`, unit: 'kcal', color: 'brand', icon: Flame },
              { label: 'Protein', value: `${plan.meals.filter(m => m.day === 0).reduce((s, m) => s + m.macros.protein, 0)}g`, target: `${Math.round(plan.dailyCalories * (plan.macroSplit.protein / 100) / 4)}g`, color: 'success', icon: Dumbbell },
              { label: 'Carbs', value: `${plan.meals.filter(m => m.day === 0).reduce((s, m) => s + m.macros.carbs, 0)}g`, target: `${Math.round(plan.dailyCalories * (plan.macroSplit.carbs / 100) / 4)}g`, color: 'info', icon: Flame },
              { label: 'Fat', value: `${plan.meals.filter(m => m.day === 0).reduce((s, m) => s + m.macros.fat, 0)}g`, target: `${Math.round(plan.dailyCalories * (plan.macroSplit.fat / 100) / 9)}g`, color: 'warning', icon: Heart },
            ].map((macro, i) => (
              <Card key={i} className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <macro.icon className={cn('w-5 h-5', `text-${macro.color}-500`)} />
                  <span className="text-sm text-text-tertiary">{macro.label}</span>
                </div>
                <div className="text-2xl font-bold text-text-primary">{macro.value}</div>
                {macro.target && <div className="text-xs text-text-tertiary">Target: {macro.target}</div>}
              </Card>
            ))}
          </div>

          {/* Weekly View */}
          <Card className="p-4 overflow-x-auto">
            <h3 className="heading-4 mb-4">Weekly Meal Schedule</h3>
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="text-left text-sm text-text-tertiary border-b border-border-light">
                  <th className="p-3 font-medium w-24">Meal</th>
                  {days.map((day, i) => (
                    <th key={day} className="p-3 font-medium text-center">
                      <div className="font-semibold text-text-primary">{day}</div>
                      <div className="text-xs text-text-tertiary">{new Date(Date.now() + i * 86400000).getDate()}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {mealTypes.map((mealType) => (
                  <tr key={mealType} className="border-b border-border-light/50">
                    <td className="p-3 font-medium text-text-secondary capitalize">{mealLabels[mealType]}</td>
                    {days.map((_, dayIndex) => {
                      const meal = plan.meals.find(m => m.day === dayIndex && m.mealType === mealType);
                      return (
                        <td key={dayIndex} className="p-2 text-center">
                          {meal ? (
                            <div className="bg-brand-50 rounded-lg p-2 text-xs hover:bg-brand-100 transition-colors cursor-pointer">
                              <div className="font-medium text-brand-700 truncate">{meal.items.length} items</div>
                              <div className="text-brand-600">{meal.totalCalories} kcal</div>
                            </div>
                          ) : (
                            <div className="text-text-tertiary text-xs">—</div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* Day Detail */}
          <div className="space-y-4">
            {days.map((day, dayIndex) => {
              const dayMeals = plan.meals.filter(m => m.day === dayIndex);
              const isExpanded = expandedDays.has(dayIndex);
              const dayTotal = dayMeals.reduce((s, m) => s + m.totalCalories, 0);

              return (
                <Card key={dayIndex} className="p-4">
                  <button
                    onClick={() => toggleDay(dayIndex)}
                    className="w-full flex items-center justify-between py-2"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-brand-100 flex items-center justify-center">
                        <span className="font-semibold text-brand-500">{day}</span>
                      </div>
                      <div>
                        <h4 className="font-medium text-text-primary">{new Date(Date.now() + dayIndex * 86400000).toLocaleDateString('en-IN', { weekday: 'long', month: 'short', day: 'numeric' })}</h4>
                        <p className="text-sm text-text-tertiary">{dayMeals.length} meals • {dayTotal} kcal</p>
                      </div>
                    </div>
                    <ChevronDown className={cn('w-5 h-5 text-text-tertiary transition-transform', isExpanded && 'rotate-180')} />
                  </button>

                  {isExpanded && (
                    <div className="mt-4 space-y-3 animate-slide-down">
                      {dayMeals.map((meal) => (
                        <div key={meal.mealType} className="p-3 bg-surface-1 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-text-primary capitalize">{mealLabels[meal.mealType]}</span>
                            <Badge variant="info" size="sm">{meal.totalCalories} kcal</Badge>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {meal.items.map((item, idx) => (
                              <Badge key={idx} variant="neutral" size="sm">
                                Item {item.menuItemId?.slice(-1)} × {item.quantity}
                              </Badge>
                            ))}
                          </div>
                          <div className="flex items-center gap-4 mt-2 text-xs text-text-tertiary">
                            <span>P: {meal.macros.protein}g</span>
                            <span>C: {meal.macros.carbs}g</span>
                            <span>F: {meal.macros.fat}g</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button variant="primary" fullWidth className="gap-2">
              <ArrowRight className="w-4 h-4" />
              Order This Week's Plan
            </Button>
            <Button variant="outline" fullWidth>Export to Calendar</Button>
          </div>
        </div>
      )}

      {/* Generate New Tab */}
      {activeTab === 'generate' && (
        <div className="space-y-6 max-w-2xl">
          <Card className="p-6">
            <h3 className="heading-3 mb-6">Create Your Personalized Plan</h3>

            <div className="space-y-6">
              {/* Goal Selection */}
              <div>
                <label className="label">Health Goal</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {healthGoals.map((goal) => (
                    <button
                      key={goal.value}
                      onClick={() => setSelectedGoal(goal.value)}
                      className={cn(
                        'p-4 rounded-xl border-2 text-left transition-all',
                        selectedGoal === goal.value
                          ? 'border-brand-500 bg-brand-50'
                          : 'border-border-light hover:border-brand-300'
                      )}
                    >
                      <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center mb-3', selectedGoal === goal.value ? 'bg-brand-500 text-white' : 'bg-surface-1 text-brand-500')}>
                        {goal.icon}
                      </div>
                      <h4 className="font-medium text-text-primary">{goal.label}</h4>
                      <p className="text-xs text-text-tertiary mt-1">{goal.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Dietary Restrictions */}
              <div>
                <label className="label">Dietary Restrictions</label>
                <div className="flex flex-wrap gap-2">
                  {dietaryRestrictions.map((restriction) => (
                    <button
                      key={restriction.value}
                      onClick={() => toggleRestriction(restriction.value)}
                      className={cn('chip', selectedRestrictions.includes(restriction.value) && 'chip-active')}
                    >
                      {restriction.icon}
                      {restriction.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Calorie Target */}
              <div>
                <label className="label">Daily Calorie Target</label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="1200"
                    max="3000"
                    step="50"
                    value={dailyCalories}
                    onChange={(e) => setDailyCalories(Number(e.target.value))}
                    className="flex-1 h-2 bg-brand-100 rounded-lg appearance-none accent-brand-500"
                  />
                  <div className="w-24 text-right font-mono text-lg font-semibold text-brand-500">{dailyCalories} kcal</div>
                </div>
                <p className="text-sm text-text-tertiary mt-1">Adjust based on your TDEE and goals</p>
              </div>

              {/* Macro Split */}
              <div>
                <label className="label">Macro Split (%)</label>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Protein', color: 'success', value: 30 },
                    { label: 'Carbs', color: 'info', value: 40 },
                    { label: 'Fat', color: 'warning', value: 30 },
                  ].map((macro) => (
                    <div key={macro.label} className="p-4 bg-surface-1 rounded-lg text-center">
                      <div className={cn('text-3xl font-bold mb-1', `text-${macro.color}-500`)}>{macro.value}%</div>
                      <div className="text-sm text-text-tertiary">{macro.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              <Button variant="primary" fullWidth size="lg" className="gap-2" onClick={() => setShowGenerateModal(true)}>
                <Sparkles className="w-4 h-4" />
                Generate My Plan
              </Button>
            </div>
          </Card>

          {/* Tips */}
          <Card className="p-4 bg-success-bg border-success/20">
            <h4 className="font-semibold text-success mb-2 flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              Tips for Best Results
            </h4>
            <ul className="text-sm text-success/80 space-y-1">
              <li>• Be honest about your activity level for accurate calorie targets</li>
              <li>• Prep meals in advance to stay on track</li>
              <li>• Track your progress weekly and adjust as needed</li>
              <li>• Stay hydrated - aim for 2-3L water daily</li>
            </ul>
          </Card>
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          {[
            { name: 'Weight Loss Plan - Week 1', goal: 'weight_loss', date: 'Dec 4-10, 2024', status: 'completed' },
            { name: 'Maintenance Plan', goal: 'maintenance', date: 'Nov 27 - Dec 3, 2024', status: 'completed' },
            { name: 'Muscle Gain - Phase 1', goal: 'muscle_gain', date: 'Nov 20-26, 2024', status: 'completed' },
          ].map((plan, i) => (
            <Card key={i} className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-text-primary">{plan.name}</h4>
                  <p className="text-sm text-text-tertiary">{plan.date} • {plan.goal.replace('_', ' ')}</p>
                </div>
                <Badge variant={plan.status === 'completed' ? 'success' : 'info'}>{plan.status}</Badge>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Generate Modal */}
      {showGenerateModal && (
        <div className="fixed inset-0 z-modal">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowGenerateModal(false)} />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-surface-0 rounded-2xl shadow-xl w-full max-w-md mx-4 max-h-[80vh] overflow-y-auto animate-scale-in z-modal">
            <div className="p-6 border-b border-border-light flex items-center justify-between sticky top-0 bg-surface-0 z-10">
              <h2 className="heading-4">Generating Your Plan...</h2>
              <button onClick={() => setShowGenerateModal(false)} className="p-2 rounded-lg hover:bg-surface-2">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-brand-100 flex items-center justify-center animate-pulse">
                <Sparkles className="w-10 h-10 text-brand-500" />
              </div>
              <h3 className="heading-4 mb-2">Creating your personalized meal plan</h3>
              <p className="text-text-secondary mb-6">Our AI is analyzing your preferences and generating a week of delicious, nutritious meals.</p>
              <div className="space-y-4">
                <div className="h-2 bg-surface-2 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-500 rounded-full animate-pulse" style={{ width: '60%' }} />
                </div>
                <p className="text-sm text-text-tertiary">Analyzing dietary preferences...</p>
              </div>
              <Button variant="primary" fullWidth size="lg" onClick={() => setShowGenerateModal(false)}>
                View My Plan
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}