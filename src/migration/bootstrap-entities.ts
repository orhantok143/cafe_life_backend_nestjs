import { Business } from "src/business/entities/business.entity";
import { Product } from "src/product/entities/product.entity";
import { Review } from "src/review/entities/review.entity";
import { User } from "src/user/entities/user.entity";

export const bootstrapEntities = [
    {
        entity: Business,
        table: 'business',
        businessId: undefined,
    },
    {
        entity: Product,
        table: 'products',
        businessId: undefined,
    },

    {
        entity: User,
        table: 'users',
        businessId: undefined,
    }
]