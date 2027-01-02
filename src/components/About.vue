<template>
    <v-container class="py-6" style="max-width: 1100px;">
        <!-- HERO -->
        <v-card class="pa-6 mb-6 text-center" variant="outlined">
            <v-img :src="logo" :width="96" :height="96" class="mx-auto mb-3" contain></v-img>
            <h1 class="text-h4 font-weight-bold">{{ $t('About Calories Tracker') }}</h1>
            <div class="mt-1 mb-3"><v-chip color="primary" variant="tonal" size="small">{{ `${store.version} (${store.versiondate.toISOString().slice(0, 10)})` }}</v-chip></div>
            <p class="text-body-1 text-medium-emphasis mx-auto" style="max-width: 720px;">{{ $t('Manage your meals, your recipes, your calories and your biometric data.') }}</p>
            <div class="d-flex justify-center flex-wrap ga-3 mt-4">
                <v-btn href="https://github.com/turulomio/calories_tracker" target="_blank" variant="tonal" color="primary" prepend-icon="mdi-github">{{ $t('Frontend repository') }}</v-btn>
                <v-btn href="https://github.com/turulomio/django_calories_tracker" target="_blank" variant="tonal" color="secondary" prepend-icon="mdi-server">{{ $t('Backend repository') }}</v-btn>
            </div>
        </v-card>

        <!-- FEATURES -->
        <v-card class="pa-6 mb-6" variant="outlined">
            <h2 class="text-h5 font-weight-bold mb-4"><v-icon class="mr-2" color="primary">mdi-star-four-points</v-icon>{{ $t('Project features') }}</h2>
            <v-row>
                <v-col v-for="feature in features" :key="feature.key" cols="12" md="6">
                    <v-card class="pa-4 h-100" variant="tonal" :color="feature.color">
                        <div class="d-flex align-start">
                            <v-icon :color="feature.color" size="28" class="mr-3 mt-1">{{ feature.icon }}</v-icon>
                            <div>
                                <div class="text-subtitle-1 font-weight-bold">{{ feature.title }}</div>
                                <div class="text-body-2 mt-1">{{ feature.description }}</div>
                            </div>
                        </div>
                    </v-card>
                </v-col>
            </v-row>
        </v-card>

        <!-- NUTRIENT RECOMMENDATIONS -->
        <v-card class="pa-6 mb-6" variant="outlined">
            <h2 class="text-h5 font-weight-bold mb-2"><v-icon class="mr-2" color="success">mdi-nutrition</v-icon>{{ $t('Recommended nutrient percentages and daily amounts') }}</h2>
            <p class="text-body-2 text-medium-emphasis mb-4">{{ $t('Reference values used to interpret daily intake balance and compliance charts (based on WHO and EFSA dietary guidelines for healthy adults).') }}</p>
            <v-table density="comfortable">
                <thead>
                    <tr>
                        <th>{{ $t('Nutrient') }}</th>
                        <th>{{ $t('Recommended range / amount') }}</th>
                        <th>{{ $t('Goal type') }}</th>
                        <th>{{ $t('Notes') }}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="item in recommendations" :key="item.key">
                        <td class="font-weight-medium"><v-icon :color="item.color" size="small" class="mr-2">{{ item.icon }}</v-icon>{{ item.name }}</td>
                        <td class="font-weight-bold">{{ item.target }}</td>
                        <td><v-chip size="x-small" variant="tonal" :color="item.goalColor">{{ item.goalType }}</v-chip></td>
                        <td class="text-body-2">{{ item.notes }}</td>
                    </tr>
                </tbody>
            </v-table>
        </v-card>

        <!-- DATA SOURCES -->
        <v-card class="pa-6 mb-6" variant="outlined">
            <h2 class="text-h5 font-weight-bold mb-4"><v-icon class="mr-2" color="info">mdi-database-search</v-icon>{{ $t('Information sources') }}</h2>
            <v-list lines="two">
                <v-list-item v-for="source in sources" :key="source.key" :prepend-icon="source.icon">
                    <v-list-item-title class="font-weight-bold">{{ source.title }}</v-list-item-title>
                    <v-list-item-subtitle class="text-wrap">{{ source.description }}</v-list-item-subtitle>
                </v-list-item>
            </v-list>
            <v-alert type="info" variant="tonal" class="mt-4" icon="mdi-information-outline">{{ $t('Disclaimer: Nutritional calculations and recommendations shown in Calories Tracker are for personal tracking and informational purposes only and do not replace professional medical or nutritional advice.') }}</v-alert>
        </v-card>
    </v-container>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useStore } from '../store.js'
import logo from '@/assets/calories_tracker.png'

const { t } = useI18n()
const store = useStore()

const features = computed(() => [
    {
        key: 'meals',
        icon: 'mdi-silverware-fork-knife',
        color: 'primary',
        title: t('Daily meals and compliance'),
        description: t('Log daily meals with exact time and quantities, compare totals against your daily recommendations, inspect macronutrient and timeline charts, and review your most frequent meals.'),
    },
    {
        key: 'products',
        icon: 'mdi-apple',
        color: 'green',
        title: t('Products, elaborated products and Open Food Facts'),
        description: t('Manage system, custom and Open Food Facts products with full nutritional data, serving formats, additive risk indicators, and elaborated products calculated from ingredients.'),
    },
    {
        key: 'recipes',
        icon: 'mdi-book-open-variant',
        color: 'orange',
        title: t('Recipes and elaborations'),
        description: t('Create and organize recipes with photos, links, elaborations scaled by diners, cooking experiences, shopping lists, PDF export and automatic elaborated product generation.'),
    },
    {
        key: 'biometrics',
        icon: 'mdi-scale-bathroom',
        color: 'teal',
        title: t('Biometrics and statistics'),
        description: t('Track weight and height evolution over time, compute BMI and Basal Metabolic Rate (BMR) according to your activity level and weight goal, and monitor long-term trends.'),
    },
    {
        key: 'pills',
        icon: 'mdi-pill',
        color: 'purple',
        title: t('Pill organizer'),
        description: t('Schedule recurring medication or supplement intakes (daily or every N hours) and track completed or late doses.'),
    },
    {
        key: 'pots',
        icon: 'mdi-pot-steam',
        color: 'brown',
        title: t('Pots and containers'),
        description: t('Store tare weights and photos of your cooking pots so you can easily calculate the exact final net weight of your recipe elaborations.'),
    },
])

const recommendations = computed(() => [
    {
        key: 'calories',
        icon: 'mdi-fire',
        color: 'orange',
        name: t('Calories'),
        target: t('Personalized (BMR & activity)'),
        goalType: t('Personalized target'),
        goalColor: 'primary',
        notes: t('Calculated from your biometric profile (weight, height, age, activity level and weight wish: lose, maintain or gain).'),
    },
    {
        key: 'carbohydrate',
        icon: 'mdi-bread-slice',
        color: 'green',
        name: t('Carbohydrate'),
        target: '45% – 60% kcal',
        goalType: t('Target range'),
        goalColor: 'blue-grey',
        notes: t('Provides 4 kcal/g. Prioritize complex carbohydrates from whole grains, legumes, fruits and vegetables.'),
    },
    {
        key: 'protein',
        icon: 'mdi-food-drumstick',
        color: 'blue',
        name: t('Protein'),
        target: '15% – 25% kcal (0.8 – 1.6 g/kg)',
        goalType: t('Target range'),
        goalColor: 'blue-grey',
        notes: t('Provides 4 kcal/g. Essential for preserving muscle mass, especially during calorie deficits or physical activity.'),
    },
    {
        key: 'fat',
        icon: 'mdi-water',
        color: 'amber',
        name: t('Fat'),
        target: '20% – 35% kcal',
        goalType: t('Target range'),
        goalColor: 'blue-grey',
        notes: t('Provides 9 kcal/g. Prefer unsaturated fats and keep saturated fats below 10% of daily calories.'),
    },
    {
        key: 'fiber',
        icon: 'mdi-leaf',
        color: 'teal',
        name: t('Fiber'),
        target: '≥ 25 – 30 g / day',
        goalType: t('Minimum'),
        goalColor: 'teal',
        notes: t('Supports digestive health, satiety and glycemic control. Reaching or exceeding the daily target is beneficial.'),
    },
    {
        key: 'sugars',
        icon: 'mdi-cube-outline',
        color: 'pink',
        name: t('Sugars'),
        target: '< 10% kcal (ideal < 5%, ~25 – 50 g)',
        goalType: t('Maximum'),
        goalColor: 'error',
        notes: t('WHO recommends keeping free sugars below 10% of total energy intake, with additional benefits below 5%.'),
    },
    {
        key: 'sodium',
        icon: 'mdi-shaker-outline',
        color: 'deep-purple',
        name: t('Sodium / Salt'),
        target: '< 2000 mg Na (< 5 g salt)',
        goalType: t('Maximum'),
        goalColor: 'error',
        notes: t('In Meals, salt is converted to sodium using 1 g salt ≈ 396 mg sodium to compute total daily sodium intake.'),
    },
])

const sources = computed(() => [
    {
        key: 'off',
        icon: 'mdi-database',
        title: t('Open Food Facts'),
        description: t('Open collaborative food products database used to search and import nutritional information per 100 g directly into your catalog.'),
    },
    {
        key: 'custom',
        icon: 'mdi-food-takeout-box',
        title: t('Manufacturer labels and elaborated products'),
        description: t('Custom products entered from package nutrition labels and elaborated products automatically computed from ingredient proportions and final cooked weight.'),
    },
    {
        key: 'who',
        icon: 'mdi-heart-pulse',
        title: t('WHO & EFSA dietary guidelines'),
        description: t('Macronutrient energy factors (4/4/9 kcal/g) and recommended daily ranges for fiber, free sugars, fats and sodium follow World Health Organization and European Food Safety Authority references.'),
    },
    {
        key: 'additives',
        icon: 'mdi-flask-outline',
        title: t('Food additive risk catalog'),
        description: t('Each product tracks its food additives and displays an overall additive risk indicator (low, moderate, high) using color-coded icons across tables.'),
    },
])
</script>
