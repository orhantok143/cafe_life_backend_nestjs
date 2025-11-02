import { Body, Controller, Delete, Get, Param, Post, Put, Request} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from './entities/role.enum';
import { Public } from 'src/common/decorator/public.decorator';


@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Public()
  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.createUser(createUserDto);
  }

  @Public()
  @Get()
  findAll() {
    return this.userService.findAllUser();
  }

  @Get("one")
  findOneUserByToken(@Request() req:any) {
    return this.userService.findUserAdmin(req);
  }

  @Get(':userId')
  findOne(@Param('userId') userId: string) {
    return this.userService.findUser(userId);
  }

  @Put(':userId')
  update(@Param('userId') userId: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.updateUser(userId, updateUserDto);
  }

  @Delete(':userId')
  remove(@Param('userId') userId: string) {
    return this.userService.deleteUser(userId);
  }

  @Roles(Role.User, Role.Admin)
  @Post('/followers/:followerId')
  followerUser( @Request() req: any,@Param('followerId') followerId: string) {
    return this.userService.followUser(req.user.userId,followerId);
  }

  @Roles(Role.User,Role.Admin)
  @Post('/unfollowers/:followeredId')
  unfollowUser(@Request() req: any ,@Param('followeredId') followeredId: string, ) {
    return this.userService.unfollowUser(req.user.userId,followeredId);
  }

  @Roles(Role.User,Role.Admin)
  @Post('/unfollowing/:unFollowingId')
  unfollowUserById(@Request() req: any ,@Param('unFollowingId') unFollowingId: string, ) {
    return this.userService.unfollowUserById(req.user.userId,unFollowingId);
  }

  @Roles(Role.User,Role.Admin)
  @Post('/following/:followerId')
  removeFollower(@Request() req: any, @Param('followerId') followerId: string) {
    return this.userService.removeFollower(req.user.userId, followerId);
  }

  @Roles(Role.User,Role.Admin)
  @Get('/followers')
  getFollowers(@Request() req: any) {
    return this.userService.getFollowers(req.user.userId);
  }

  @Roles(Role.User,Role.Admin)
  @Get('/following')
  getFollowing(@Request() req: any) {
    return this.userService.getFollowing(req.user.userId);
  }

  @Roles(Role.User,Role.Admin)
  @Post('/favorite/add/:favorite')
  addFavorite(@Request() req: any, @Body('favorite') favorite: string) {
    return this.userService.addFavorite(req.user.userId, favorite);
  }

  @Roles(Role.User,Role.Admin)
  @Post('/favorite/remove/:favorite')
  removeFavorite(@Request() req: any, @Body('favorite') favorite: string) {
    return this.userService.removeFavorite(req.user.userId, favorite);
  }

  @Roles(Role.User,Role.Admin)
  @Get('/favorites')
  getFavorites(@Request() req: any) {
    return this.userService.getFavorites(req.user.userId);
  }

}

