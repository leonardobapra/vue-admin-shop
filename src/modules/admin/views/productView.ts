import { createUpdateProductAction, getProductById } from '@/modules/products/actions';
import { useMutation, useQuery } from '@tanstack/vue-query';
import { defineComponent, ref, watch, watchEffect } from 'vue';
import { useRouter } from 'vue-router';
import { useFieldArray, useForm } from 'vee-validate';
import * as yup from 'yup';
import CustomInput from '@/modules/common/components/CustomInput.vue';
import CustomTextArea from '@/modules/common/components/CustomTextArea.vue';
import { useToast } from 'vue-toastification';

const validationSchema = yup.object({
  title: yup.string().required().min(3),
  slug: yup.string().required(),
  description: yup.string().required(),
  price: yup.number().required().min(0),
  stock: yup.number().required().min(1),
  gender: yup.string().oneOf(['men', 'women', 'kid']).required(),
});

export default defineComponent({
  components: {
    CustomInput,
    CustomTextArea,
  },
  name: 'ProductView',
  props: {
    productId: {
      type: String,
      required: true,
    },
  },

  setup(props) {
    const router = useRouter();
    const toast = useToast();

    const {
      data: product,
      isError,
      isLoading,
      refetch,
    } = useQuery({
      queryKey: ['product', props.productId],
      queryFn: () => getProductById(props.productId),
      retry: false,
    });

    const {
      mutate,
      isPending,
      isSuccess: isUpdateSucces,
      data: updateProduct,
    } = useMutation({
      mutationFn: createUpdateProductAction,
    });

    const { values, defineField, errors, handleSubmit, resetForm, meta } = useForm({
      validationSchema,
    });
    const [title, titleAttrs] = defineField('title');
    const [slug, slugAttrs] = defineField('slug');
    const [description, descriptionAttrs] = defineField('description');
    const [price, priceAttrs] = defineField('price');
    const [stock, stockAttrs] = defineField('stock');
    const [gender, genderAttrs] = defineField('gender');

    const { fields: imageFields } = useFieldArray<string>('images');

    const {
      fields: sizesFields,
      remove: removeSize,
      push: pushSize,
    } = useFieldArray<string>('sizes');

    const imagesSubidas = ref<File[]>([]);

    const onSubmit = handleSubmit((values) => {
      const formValues = {
        ...values,
        images: [...values.images, ...imagesSubidas.value],
      };
      mutate(formValues);
    });

    const toggleSize = (size: string) => {
      const currentSizes = sizesFields.value.map((s) => s.value);
      if (currentSizes.includes(size)) {
        const index = currentSizes.indexOf(size);
        removeSize(index);
      } else {
        pushSize(size);
      }
    };

    const onFileChange = (event: Event) => {
      const target = event.target as HTMLInputElement;
      const fileList = target.files;
      if (!fileList) return;
      if (fileList.length === 0) return;

      for (const imageFile of fileList) {
        imagesSubidas.value.push(imageFile);
      }
    };

    watchEffect(() => {
      console.log('Loaded product:', product.value);
      if (isError.value && !isLoading.value) {
        router.replace({ name: 'admin-products' });
        return;
      }
    });

    watch(
      product,
      () => {
        if (!product) return;
        resetForm({
          values: product.value,
        });
      },
      {
        deep: true,
        immediate: true,
      },
    );

    watch(isUpdateSucces, (value) => {
      if (!value) return;
      toast.success('Producto actualizado correctamente');

      router.replace(`/admin/product/${updateProduct.value!.id}`);

      resetForm({
        values: updateProduct.value,
      });
      imagesSubidas.value = [];
    });

    watch(
      () => props.productId,
      () => {
        refetch();
      },
    );

    return {
      // Properties
      values,
      errors,
      meta,

      title,
      titleAttrs,
      slug,
      slugAttrs,
      description,
      descriptionAttrs,
      price,
      priceAttrs,
      stock,
      stockAttrs,
      gender,
      genderAttrs,
      isPending,
      imagesSubidas,
      onFileChange,

      imageFields,
      sizesFields,
      // getters
      allSizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],

      //Actions
      onSubmit,
      toggleSize,

      hasSize: (size: string) => {
        return sizesFields.value.some((s) => s.value === size);
      },
      temporalImageUrls: (imageFile: File) => {
        return URL.createObjectURL(imageFile);
      },
    };
  },
});
