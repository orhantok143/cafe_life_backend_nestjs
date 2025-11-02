import { Controller, Get, Post, Body, Param, Delete, Put } from '@nestjs/common';
import { PanelService } from './panel.service';
import { CreatePanelDto } from './dto/create-panel.dto';
import { UpdatePanelDto } from './dto/update-panel.dto';

@Controller('panel')
export class PanelController {
  constructor(private readonly panelService: PanelService) {}

  @Post("business/:businessId")
  create(@Param("businessId") businessId:string, @Body() createPanelDto: CreatePanelDto) {
    return this.panelService.createPanel(businessId,createPanelDto);
  }

  @Get("business/:businessId")
  findAll(@Param("businessId") businessId:string) {
    return this.panelService.findAllPanel(businessId);
  }

  @Get("business/:businessId/:panelId")
  findOne(@Param() params:{businessId:string,panelId:string}) {
    return this.panelService.findOnePanel(params);
  }

  @Put("business/:businessId/:panelId")
  update(@Param() params:{businessId:string,panelId:string}, @Body() updatePanelDto: UpdatePanelDto) {
    return this.panelService.updatePanel(params, updatePanelDto);
  }

  @Delete("business/:businessId/:panelId")
  remove(@Param() params:{businessId:string,panelId:string}) {
    return this.panelService.removePanel(params);
  }
}
