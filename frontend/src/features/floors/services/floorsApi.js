import { baseApi } from '@/services/api/baseApi';

export const floorsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFloors: builder.query({
      query: () => '/floors',
      transformResponse: (response) => response?.data ?? [],
      providesTags: (result = []) => [
        { type: 'Floors', id: 'LIST' },
        ...result.map((f) => ({ type: 'Floors', id: f.id })),
      ],
    }),
    getFloorById: builder.query({
      query: (id) => `/floors/${id}`,
      transformResponse: (response) => response?.data ?? null,
      providesTags: (_result, _error, id) => [{ type: 'Floors', id }],
    }),
    createFloor: builder.mutation({
      query: (body) => ({
        url: '/floors',
        method: 'POST',
        body,
      }),
      transformResponse: (response) => response?.data ?? null,
      invalidatesTags: [{ type: 'Floors', id: 'LIST' }],
    }),
    updateFloor: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/floors/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (response) => response?.data ?? null,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Floors', id: 'LIST' },
        { type: 'Floors', id },
      ],
    }),
    deleteFloor: builder.mutation({
      query: (id) => ({
        url: `/floors/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Floors', id: 'LIST' },
        { type: 'Floors', id },
        { type: 'Machines', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetFloorsQuery,
  useGetFloorByIdQuery,
  useCreateFloorMutation,
  useUpdateFloorMutation,
  useDeleteFloorMutation,
} = floorsApi;
