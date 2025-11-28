<template>
  <div>
    <input
      :type="type"
      :value="modelValue"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement)?.value ?? '')"
      @blur="$emit('blur')"
      :class="['form-control', { 'border-red-500': error }]"
    />
    <span class="text-red-400" v-if="error"> {{ error }} </span>
  </div>
</template>

<script lang="ts" setup>
interface Props {
  modelValue?: string | number;
  type?: 'text' | 'number';
  error?: string;
}

withDefaults(defineProps<Props>(), {
  type: 'text',
});

defineEmits<{
  (e: 'update:modelValue', value: string | number): void;
  (e: 'blur'): void;
}>();
</script>

<style scoped>
@reference "@/assets/main.css";

.form-control {
  @apply shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none;
}
</style>
