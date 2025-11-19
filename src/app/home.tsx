import { eq, like } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/expo-sqlite'
import { useSQLiteContext } from 'expo-sqlite'
import { useEffect, useState } from 'react'
import {
  Alert,
  Button,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as ProductSchema from '../database/schemas/product-schema'

type DataProps = {
  id: number
  name: string
}

export function Home() {
  const [name, setName] = useState('')
  const [search, setSearch] = useState('')
  const [data, setData] = useState<DataProps[]>([])
  const database = useSQLiteContext()
  const db = drizzle(database, { schema: ProductSchema })

  async function fetchProducts() {
    try {
      const response = await db.query.product.findMany({
        where: like(ProductSchema.product.name, `%${search}%`),
      })
      setData(response)
    } catch (error) {
      console.log('Error fetching products:', error)
    }
  }

  async function add() {
    try {
      const response = await db.insert(ProductSchema.product).values({ name })

      Alert.alert(
        'Success',
        'Product added successfully! ID: ' + response.lastInsertRowId,
      )

      setName('')
      await fetchProducts()
    } catch (error) {
      console.log('Error adding products:', error)
    }
  }

  async function remove(id: number) {
    try {
      Alert.alert('Confirm', 'Are you sure you want to delete this product?', [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await db
              .delete(ProductSchema.product)
              .where(eq(ProductSchema.product.id, id))
            await fetchProducts()
          },
        },
      ])
    } catch (error) {
      console.log('Error removing products:', error)
    }
  }

  async function show(id: number) {
    try {
      const response = await db.query.product.findFirst({
        where: eq(ProductSchema.product.id, id),
      })
      Alert.alert('Product', `ID: ${response?.id}\nName: ${response?.name}`)
    } catch (error) {
      console.log('Error showing product:', error)
    }
  }

  const { top, bottom } = useSafeAreaInsets()

  useEffect(() => {
    fetchProducts()
  }, [search])

  return (
    <View
      style={{
        flex: 1,
        paddingTop: top + 20,
        paddingBottom: bottom + 20,
        paddingHorizontal: 20,
        gap: 16,
      }}
    >
      <TextInput
        placeholder="Nome"
        onChangeText={setName}
        value={name}
        style={{
          height: 54,
          borderWidth: 1,
          borderRadius: 6,
          borderColor: '#999',
          paddingHorizontal: 16,
        }}
      />

      <Button title="Salvar" onPress={add} />

      <TextInput
        placeholder="Pesquisar..."
        onChangeText={setSearch}
        value={search}
        style={{
          height: 54,
          borderWidth: 1,
          borderRadius: 6,
          borderColor: '#999',
          paddingHorizontal: 16,
        }}
      />

      <FlatList
        data={data}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Pressable
            style={{ padding: 16, borderWidth: 1, borderRadius: 6 }}
            onPress={() => show(item.id)}
            onLongPress={() => remove(item.id)}
          >
            <Text>{item.name}</Text>
          </Pressable>
        )}
        ListEmptyComponent={() => <Text>Nenhum item encontrado</Text>}
        contentContainerStyle={{ gap: 16 }}
      />
    </View>
  )
}
