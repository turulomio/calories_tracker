<template>
    <div class="pa-4">
        <v-card v-if="meals.length === 0" class="pa-8 text-center" variant="outlined">
            <v-icon size="56" color="grey" class="mb-2">mdi-food-apple-outline</v-icon>
            <div class="text-h6">{{ $t('No meals recorded for this day yet') }}</div>
            <div class="text-body-2 text-medium-emphasis mt-1">{{ $t('Add a meal to see your daily intake and compliance charts.') }}</div>
        </v-card>

        <div v-else>
            <!-- KPI ROW -->
            <v-row v-if="biometric" class="mb-2">
                <v-col cols="12" md="4">
                    <v-card class="pa-4 h-100 d-flex align-center" variant="outlined">
                        <v-progress-circular :model-value="Math.min(caloriesPct, 100)" :color="caloriesColor" :size="96" :width="10" class="mr-4 flex-shrink-0"><span class="text-subtitle-1 font-weight-bold">{{ round(caloriesPct, 0) }}%</span></v-progress-circular>
                        <div>
                            <div class="text-overline text-medium-emphasis">{{ $t('Caloric balance') }}</div>
                            <div class="text-h6 font-weight-bold">{{ round(totals.calories, 0) }} / {{ round(biometric.bmr, 0) }} kcal</div>
                            <div class="text-body-2" :class="caloriesRemaining >= 0 ? 'text-success' : 'text-error'">{{ caloriesRemaining >= 0 ? $t('[0] kcal remaining').format(round(caloriesRemaining, 0)) : $t('[0] kcal over target').format(round(Math.abs(caloriesRemaining), 0)) }}</div>
                        </div>
                    </v-card>
                </v-col>

                <v-col cols="12" md="4">
                    <v-card class="pa-4 h-100 d-flex flex-column justify-center" variant="outlined">
                        <div class="d-flex align-center justify-space-between mb-2">
                            <div class="text-overline text-medium-emphasis">{{ $t('Daily compliance') }}</div>
                            <v-chip :color="scoreBadge.color" size="small" variant="flat" :prepend-icon="scoreBadge.icon">{{ scoreBadge.label }}</v-chip>
                        </div>
                        <div class="text-h5 font-weight-bold">{{ compliantCount }} / {{ goals.length }} {{ $t('goals met') }}</div>
                        <v-progress-linear :model-value="goals.length ? (compliantCount / goals.length) * 100 : 0" :color="scoreBadge.color" height="8" rounded class="mt-2"></v-progress-linear>
                    </v-card>
                </v-col>

                <v-col cols="12" md="4">
                    <v-card class="pa-4 h-100 d-flex flex-column justify-center" variant="outlined">
                        <div class="text-overline text-medium-emphasis">{{ $t('Daily tip') }}</div>
                        <div class="d-flex align-center mt-1">
                            <v-icon :color="dailyTip.color" class="mr-2">{{ dailyTip.icon }}</v-icon>
                            <div class="text-body-2">{{ dailyTip.text }}</div>
                        </div>
                        <div class="text-caption text-medium-emphasis mt-2">{{ $t('[0] meals · [1] g total').format(meals.length, round(totals.amount, 0)) }}</div>
                    </v-card>
                </v-col>
            </v-row>

            <!-- COMPLIANCE BARS -->
            <v-card v-if="biometric" class="pa-4 mb-4" variant="outlined">
                <div class="text-subtitle-1 font-weight-bold mb-3"><v-icon class="mr-2" color="primary">mdi-target</v-icon>{{ $t('Nutrient goals compliance') }}</div>
                <v-row>
                    <v-col v-for="goal in goals" :key="goal.key" cols="12" md="6">
                        <div class="d-flex align-center justify-space-between mb-1">
                            <div class="d-flex align-center">
                                <v-icon :color="goal.color" size="small" class="mr-2">{{ goal.icon }}</v-icon>
                                <span class="text-body-2 font-weight-medium">{{ goal.label }}</span>
                                <v-chip size="x-small" variant="tonal" class="ml-2" :color="goal.type === 'min' ? 'teal' : 'blue-grey'">{{ goal.type === 'min' ? $t('Minimum') : $t('Maximum') }}</v-chip>
                            </div>
                            <span class="text-body-2">{{ round(goal.value, 0) }} / {{ round(goal.target, 0) }} {{ goal.unit }} ({{ round(goal.pct, 0) }}%)</span>
                        </div>
                        <v-progress-linear :model-value="Math.min(goal.pct, 100)" :color="goal.color" height="10" rounded></v-progress-linear>
                    </v-col>
                </v-row>
            </v-card>

            <!-- CHARTS ROW -->
            <v-row class="mb-2">
                <v-col cols="12" md="5">
                    <v-card class="pa-4 h-100" variant="outlined">
                        <div class="text-subtitle-1 font-weight-bold mb-2"><v-icon class="mr-2" color="primary">mdi-chart-donut</v-icon>{{ $t('Macronutrient distribution') }}</div>
                        <div ref="macroChartDiv" style="width: 100%; height: 320px;"></div>
                    </v-card>
                </v-col>
                <v-col cols="12" md="7">
                    <v-card class="pa-4 h-100" variant="outlined">
                        <div class="text-subtitle-1 font-weight-bold mb-2"><v-icon class="mr-2" color="primary">mdi-chart-bar</v-icon>{{ $t('Intake throughout the day') }}</div>
                        <div ref="timelineChartDiv" style="width: 100%; height: 320px;"></div>
                    </v-card>
                </v-col>
            </v-row>

            <!-- TOP CONTRIBUTORS -->
            <v-row>
                <v-col v-for="item in topContributors" :key="item.key" cols="12" md="4">
                    <v-card class="pa-3 h-100" variant="outlined">
                        <div class="d-flex align-center">
                            <v-icon :color="item.color" size="28" class="mr-3">{{ item.icon }}</v-icon>
                            <div class="text-truncate">
                                <div class="text-caption text-medium-emphasis">{{ item.title }}</div>
                                <div class="text-body-2 font-weight-bold text-truncate">{{ item.name }}</div>
                                <div class="text-caption">{{ item.detail }}</div>
                            </div>
                        </div>
                    </v-card>
                </v-col>
            </v-row>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, shallowRef, nextTick } from 'vue'
import * as echarts from 'echarts'
import { useI18n } from 'vue-i18n'
import { round, localtime } from 'vuetify_rules'
import { listobjects_sum } from '@/functions'
import { useStore } from '@/store.js'

const { t } = useI18n()
const store = useStore()

const props = defineProps({
    meals: {
        type: Array,
        required: true,
    },
    biometric: {
        type: Object,
        required: false,
        default: null,
    },
})

const macroChartDiv = ref(null)
const timelineChartDiv = ref(null)
const macroChart = shallowRef(null)
const timelineChart = shallowRef(null)
let resizeObserver = null

const totals = computed(() => {
    const sodium = listobjects_sum(props.meals, 'sodium')
    const salt = listobjects_sum(props.meals, 'salt')
    return {
        amount: listobjects_sum(props.meals, 'amount'),
        calories: listobjects_sum(props.meals, 'calories'),
        fat: listobjects_sum(props.meals, 'fat'),
        protein: listobjects_sum(props.meals, 'protein'),
        carbohydrate: listobjects_sum(props.meals, 'carbohydrate'),
        fiber: listobjects_sum(props.meals, 'fiber'),
        sugars: listobjects_sum(props.meals, 'sugars'),
        sodium: sodium + salt * 396,
    }
})

const caloriesPct = computed(() => {
    if (!props.biometric || !props.biometric.bmr) return 0
    return (totals.value.calories / props.biometric.bmr) * 100
})

const caloriesRemaining = computed(() => {
    if (!props.biometric || !props.biometric.bmr) return 0
    return props.biometric.bmr - totals.value.calories
})

const caloriesColor = computed(() => {
    if (caloriesPct.value > 100) return 'error'
    if (caloriesPct.value >= 90) return 'warning'
    return 'success'
})

function buildGoal(key, label, value, target, unit, type) {
    const pct = target > 0 ? (value / target) * 100 : 0
    let compliant, color, icon
    if (type === 'min') {
        compliant = value >= target
        color = compliant ? 'success' : (pct >= 70 ? 'warning' : 'primary')
        icon = compliant ? 'mdi-check-circle' : 'mdi-progress-clock'
    } else {
        compliant = value <= target
        color = pct > 100 ? 'error' : (pct >= 90 ? 'warning' : 'success')
        icon = compliant ? 'mdi-check-circle' : 'mdi-alert-circle'
    }
    return { key, label, value, target, unit, type, pct, compliant, color, icon }
}

const goals = computed(() => {
    if (!props.biometric) return []
    const defs = [
        ['calories', t('Calories'), totals.value.calories, props.biometric.bmr, 'kcal', 'max'],
        ['fiber', t('Fiber'), totals.value.fiber, props.biometric.recommended_fiber, 'g', 'min'],
        ['fat', t('Fat'), totals.value.fat, props.biometric.recommended_fat, 'g', 'max'],
        ['protein', t('Protein'), totals.value.protein, props.biometric.recommended_protein, 'g', 'max'],
        ['carbohydrate', t('Carbohydrate'), totals.value.carbohydrate, props.biometric.recommended_carbohydrate, 'g', 'max'],
        ['sugars', t('Sugars'), totals.value.sugars, props.biometric.recommended_sugars, 'g', 'max'],
        ['sodium', t('Sodium'), totals.value.sodium, props.biometric.recommended_sodium, 'mg', 'max'],
    ]
    return defs
        .filter(([, , , target]) => target != null && target > 0)
        .map(([key, label, value, target, unit, type]) => buildGoal(key, label, value, target, unit, type))
})

const compliantCount = computed(() => goals.value.filter(g => g.compliant).length)

const scoreBadge = computed(() => {
    const total = goals.value.length
    if (total === 0) return { label: '-', color: 'grey', icon: 'mdi-minus-circle' }
    const ratio = compliantCount.value / total
    if (ratio === 1) return { label: t('Perfect day!'), color: 'success', icon: 'mdi-trophy' }
    if (ratio >= 0.7) return { label: t('Great track!'), color: 'success', icon: 'mdi-thumb-up' }
    if (ratio >= 0.4) return { label: t('Keep improving'), color: 'warning', icon: 'mdi-fire' }
    return { label: t('Watch your limits'), color: 'error', icon: 'mdi-alert' }
})

const dailyTip = computed(() => {
    const fiberGoal = goals.value.find(g => g.key === 'fiber')
    if (fiberGoal && !fiberGoal.compliant) {
        const missing = round(fiberGoal.target - fiberGoal.value, 1)
        return {
            icon: 'mdi-leaf',
            color: 'teal',
            text: t('You need [0] g more fiber to reach your daily goal.').format(missing),
        }
    }
    const exceeded = goals.value.filter(g => g.type === 'max' && !g.compliant)
    if (exceeded.length > 0) {
        const worst = exceeded.reduce((a, b) => (b.pct > a.pct ? b : a))
        return {
            icon: 'mdi-alert-circle-outline',
            color: 'error',
            text: t('[0] is at [1]% of your daily limit.').format(worst.label, round(worst.pct, 0)),
        }
    }
    return {
        icon: 'mdi-star-circle',
        color: 'success',
        text: t('All tracked nutritional goals are on target today!'),
    }
})

function productName(url) {
    return store.products.get(url)?.fullname || '-'
}

const topContributors = computed(() => {
    if (props.meals.length === 0) return []
    const topCal = props.meals.reduce((a, b) => ((Number(b.calories) || 0) > (Number(a.calories) || 0) ? b : a))
    const topFiber = props.meals.reduce((a, b) => ((Number(b.fiber) || 0) > (Number(a.fiber) || 0) ? b : a))
    const mealSodium = (m) => (Number(m.sodium) || 0) + (Number(m.salt) || 0) * 396
    const topSodium = props.meals.reduce((a, b) => (mealSodium(b) > mealSodium(a) ? b : a))

    return [
        {
            key: 'calories',
            title: t('Highest calories today'),
            name: productName(topCal.products),
            detail: `${round(Number(topCal.calories) || 0, 0)} kcal (${round(Number(topCal.amount) || 0, 0)} g)`,
            icon: 'mdi-fire',
            color: 'orange',
        },
        {
            key: 'fiber',
            title: t('Best fiber source today'),
            name: productName(topFiber.products),
            detail: `${round(Number(topFiber.fiber) || 0, 1)} g (${round(Number(topFiber.amount) || 0, 0)} g)`,
            icon: 'mdi-barley',
            color: 'green',
        },
        {
            key: 'sodium',
            title: t('Highest sodium today'),
            name: productName(topSodium.products),
            detail: `${round(mealSodium(topSodium), 0)} mg (${round(Number(topSodium.amount) || 0, 0)} g)`,
            icon: 'mdi-shaker-outline',
            color: 'deep-purple',
        },
    ]
})

const macroOption = computed(() => {
    const proteinKcal = round(totals.value.protein * 4, 0)
    const carbsKcal = round(totals.value.carbohydrate * 4, 0)
    const fatKcal = round(totals.value.fat * 9, 0)
    return {
        tooltip: {
            trigger: 'item',
            formatter: '{b}: {c} kcal ({d}%)',
        },
        legend: {
            bottom: 0,
        },
        color: ['#42A5F5', '#66BB6A', '#FFA726'],
        series: [
            {
                name: t('Macronutrients'),
                type: 'pie',
                radius: ['48%', '74%'],
                center: ['50%', '45%'],
                avoidLabelOverlap: true,
                itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
                label: { show: true, formatter: '{b}\n{d}%' },
                data: [
                    { value: proteinKcal, name: t('Protein') },
                    { value: carbsKcal, name: t('Carbohydrate') },
                    { value: fatKcal, name: t('Fat') },
                ],
            },
        ],
        graphic: [
            {
                type: 'text',
                left: 'center',
                top: '41%',
                style: {
                    text: `${round(totals.value.calories, 0)}\nkcal`,
                    textAlign: 'center',
                    fill: '#424242',
                    fontSize: 16,
                    fontWeight: 'bold',
                },
            },
        ],
    }
})

const timelineOption = computed(() => {
    const sorted = [...props.meals].sort((a, b) => new Date(a.datetime) - new Date(b.datetime))
    const labels = sorted.map(m => localtime(m.datetime).slice(11, 16))
    const proteinData = sorted.map(m => round((Number(m.protein) || 0) * 4, 0))
    const carbsData = sorted.map(m => round((Number(m.carbohydrate) || 0) * 4, 0))
    const fatData = sorted.map(m => round((Number(m.fat) || 0) * 9, 0))

    return {
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' },
            formatter: (params) => {
                if (!params || !params.length) return ''
                const idx = params[0].dataIndex
                const meal = sorted[idx]
                const lines = [
                    `<b>${labels[idx]} · ${productName(meal.products)}</b>`,
                    `${t('Amount (g)')}: ${round(Number(meal.amount) || 0, 0)} g`,
                    `${t('Calories')}: ${round(Number(meal.calories) || 0, 0)} kcal`,
                ]
                params.forEach(p => {
                    lines.push(`${p.marker} ${p.seriesName}: ${p.value} kcal`)
                })
                return lines.join('<br/>')
            },
        },
        legend: { bottom: 0 },
        color: ['#42A5F5', '#66BB6A', '#FFA726'],
        grid: { left: 45, right: 16, top: 16, bottom: 48 },
        xAxis: { type: 'category', data: labels },
        yAxis: { type: 'value', name: 'kcal' },
        series: [
            { name: t('Protein'), type: 'bar', stack: 'kcal', data: proteinData },
            { name: t('Carbohydrate'), type: 'bar', stack: 'kcal', data: carbsData },
            { name: t('Fat'), type: 'bar', stack: 'kcal', data: fatData },
        ],
    }
})

function initOrUpdateCharts() {
    if (props.meals.length === 0) {
        macroChart.value?.dispose()
        timelineChart.value?.dispose()
        macroChart.value = null
        timelineChart.value = null
        return
    }
    if (macroChartDiv.value) {
        if (!macroChart.value) macroChart.value = echarts.init(macroChartDiv.value)
        macroChart.value.setOption(macroOption.value, true)
    }
    if (timelineChartDiv.value) {
        if (!timelineChart.value) timelineChart.value = echarts.init(timelineChartDiv.value)
        timelineChart.value.setOption(timelineOption.value, true)
    }
}

function handleResize() {
    macroChart.value?.resize()
    timelineChart.value?.resize()
}

watch([() => props.meals, () => props.biometric], async () => {
    await nextTick()
    initOrUpdateCharts()
    handleResize()
}, { deep: true })

onMounted(() => {
    initOrUpdateCharts()
    window.addEventListener('resize', handleResize)
    if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
            initOrUpdateCharts()
            handleResize()
        })
        if (macroChartDiv.value) resizeObserver.observe(macroChartDiv.value)
        if (timelineChartDiv.value) resizeObserver.observe(timelineChartDiv.value)
    }
})

onBeforeUnmount(() => {
    window.removeEventListener('resize', handleResize)
    resizeObserver?.disconnect()
    macroChart.value?.dispose()
    timelineChart.value?.dispose()
})
</script>
