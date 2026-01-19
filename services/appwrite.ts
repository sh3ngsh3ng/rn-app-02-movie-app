import { Client, ID, Query, TablesDB } from "react-native-appwrite";


const databaseId = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID!;
const tableId = process.env.EXPO_PUBLIC_APPWRITE_TABLE_ID!;

const client = new Client().setEndpoint("https://sgp.cloud.appwrite.io/v1").setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!);

const metricsTable = new TablesDB(client);

export const updateSearchCount = async (query: string, movie: Movie) => {
    try {
        const result = await metricsTable.listRows({
            databaseId, tableId, queries: [
                Query.equal('searchTerm', query)
            ]
        })

        console.log({ result })

        if (result.rows.length > 0) {
            const existingMovie = result.rows[0];
            const res = await metricsTable.updateRow({
                databaseId,
                tableId,
                rowId: existingMovie.$id,
                data: {
                    count: existingMovie.count + 1
                }
            })
            console.log("update res: ", res)
        } else {
            await metricsTable.createRow({
                databaseId,
                tableId,
                rowId: ID.unique(),
                data: {
                    searchTerm: query,
                    movie_id: movie.id,
                    title: movie.title,
                    count: 1,
                    poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                }
            })
        }
    } catch (e) {
        console.log(e);
        throw e;
    }
}


export const getTrendingMovies = async (): Promise<TrendingMovie[] | undefined> => {
    try {
        const result = await metricsTable.listRows({
            databaseId, tableId, queries: [
                Query.limit(5),
                Query.orderDesc('count')
            ]
        })

        return result.rows as unknown as TrendingMovie[]
    } catch (err) {
        console.log(err)
        throw err;
    }
}