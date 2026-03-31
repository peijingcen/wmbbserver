'use strict';

var fs = require('fs');
var path = require('path');
var userModel = require('../../../models/user.js');
var wmbbuserModel = require('../../../models/wmbbusers.js');
var servDispModel = require('../../../models/servGuar.js');
var cabDepoModel = require('../../../models/cabDepo.js');
var perscoreModel = require('../../../models/perscore.js');
var nodemailer = require('nodemailer');
var accesstokenModel = require('../../../models/accesstoken.js');
var request = require('request');
var moment = require('moment');

var wxApp = {
  AppID: 'wx073bc48322db1362',
  AppSecret: 'fa5f7d82c32a2b3e147968077da27434'
};
var state = 'Fh24fS2a3';

var SendtoWeChat = function (accesstoken, type, openid,Id,currName,depo,stat,
	resCompAlia,rescompName,resChkFin,reqCompAlia,reqcompName,reqChkFin,creatTime,showname, servName,callback) {
	console.log('stat='+stat);
	console.log('type='+type);
	rescompName = '物贸帮帮平台';
		
	{
		/*
	if (showname==0) {
		rescompName = '物贸帮帮平台';
		reqcompName = '*';
	}				 
		 * */
	}

	var params = {};

	if (stat==0&&type=='F') {    //
		params = {
		  "touser": openid,
		  "template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=servDisp&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"商家"+rescompName+"发布新的带服务保函的订单报价(保函号"+Id+")。",
		      "color":"#173177"
		  	},
		    "keyword1": {
		      "value":Id,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":moment(creatTime).format('YYYY-MM-DD HH:mm'),
		      "color":"#173177"
		    },
		    "keyword3": {
		      "value":rescompName,
		      "color":"#173177"
		    },
		    "keyword4": {
		      "value":currName+depo,
		      "color":"#173177"
		    },		    
		    "remark": {
		      "value":"",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}
	if (stat==0&&type=='S') {
		params = {
		  "touser": openid,
		  "template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=servDisp&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":rescompName+"已成功发布了一个带服务保函的订单报价展示(保函号"+Id+")。",
		      "color":"#173177"		  		
		  	},
		    "keyword1": {
		      "value":Id,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":moment(creatTime).format('YYYY-MM-DD HH:mm'),
		      "color":"#173177"
		    },
		    "keyword3": {
		      "value":rescompName,
		      "color":"#173177"
		    },
		    "keyword4": {
		      "value":currName+depo,
		      "color":"#173177"
		    },		    
		    "remark": {
		      "value":"",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}
	
	if (stat==60&&type=='F') {
		params = {
		  "touser": openid,
		  "template_id": "0TCW8fqtVk_7E-v0XTaYRkWGnJib4bwu7aXpTVCDMmk",
			"url": "http://www.wumaobang.com/weixin/?page=servDisp&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":rescompName+"撤销带服务保函的订单（保函号"+Id+"）",
		      "color":"#173177"		  		
		  	},
		    "keyword1": {
		      "value":Id,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":currName+depo,
		      "color":"#173177"
		    },
		    "remark": {
		      "value":"点击详情查看详情",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}	

	if (stat==60&&type=='S') {
		params = {
		  "touser": openid,
		  "template_id": "0TCW8fqtVk_7E-v0XTaYRkWGnJib4bwu7aXpTVCDMmk",
			"url": "http://www.wumaobang.com/weixin/?page=servDisp&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":rescompName+"撤销带服务保函的订单（保函号"+Id+"）",
		      "color":"#173177"		  		
		  	},
		    "keyword1": {
		      "value":Id,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":currName+depo,
		      "color":"#173177"
		    },
		    "remark": {
		      "value":"点击详情查看详情",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}	
	
		if (stat==40&&type=='F') {
		params = {
		  "touser": openid,
		  "template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=servDisp&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"带服务保函的订单（保函号"+Id+"）被取消",
		      "color":"#173177"		  		
		  	},
		    "keyword1": {
		      "value":Id,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":moment(creatTime).format('YYYY-MM-DD HH:mm'),
		      "color":"#173177"
		    },
		    "keyword3": {
		      "value":rescompName,
		      "color":"#173177"
		    },
		    "keyword4": {
		      "value":currName+depo,
		      "color":"#173177"
		    },	
		    "remark": {
		      "value":"点击详情查看详情",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}	

	if (stat==40&&type=='S') {
		params = {
		  "touser": openid,
		  "template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=servDisp&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"带服务保函的订单（保函号"+Id+"）被取消",
		      "color":"#173177"		  		
		  	},
		    "keyword1": {
		      "value":Id,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":moment(creatTime).format('YYYY-MM-DD HH:mm'),
		      "color":"#173177"
		    },
		    "keyword3": {
		      "value":rescompName,
		      "color":"#173177"
		    },
		    "keyword4": {
		      "value":currName+depo,
		      "color":"#173177"
		    },
		    "remark": {
		      "value":"点击详情查看详情",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}	
	
	if (stat==10&&type=='F') {
		params = {
		  "touser": openid,
		  "template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=servDisp&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"带服务保函的订单(保函号"+Id+")被购买",
		      "color":"#173177"		  		
		  	},
		    "keyword1": {
		      "value":Id,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":moment(creatTime).format('YYYY-MM-DD HH:mm'),
		      "color":"#173177"
		    },
		    "keyword3": {
		      "value":rescompName,
		      "color":"#173177"
		    },
		    "keyword4": {
		      "value":currName+depo,
		      "color":"#173177"
		    },		    
		    "remark": {
		      "value":"",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}
	
	if (stat==10&&type=='S') {
		params = {
		  "touser": openid,
		  "template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=servDisp&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"带服务保函的订单(保函号"+Id+")被购买",
		      "color":"#173177"		  		
		  	},
		    "keyword1": {
		      "value":Id,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":moment(creatTime).format('YYYY-MM-DD HH:mm'),
		      "color":"#173177"
		    },
		    "keyword3": {
		      "value":rescompName,
		      "color":"#173177"
		    },
		    "keyword4": {
		      "value":currName+depo,
		      "color":"#173177"
		    },		    
		    "remark": {
		      "value":"",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}
	
	if (stat==30&&type=='S'&&reqChkFin==1) {
		params = {
		  "touser": openid,
		  "template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=servDisp&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"求服务方对带服务保函的订单(保函号"+Id+")履约已确认",
		      "color":"#FF0000"		  		
		  	},
		    "keyword1": {
		      "value":Id,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":moment(creatTime).format('YYYY-MM-DD HH:mm'),
		      "color":"#173177"
		    },
		    "keyword3": {
		      "value":rescompName,
		      "color":"#173177"
		    },
		    "keyword4": {
		      "value":currName+depo,
		      "color":"#173177"
		    },		    
		    "remark": {
		      "value":"",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}	

	if (stat==30&&type=='F'&&reqChkFin==1) {
		params = {
		  "touser": openid,
		  "template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=servDisp&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"求服务方对带服务保函的订单(保函号"+Id+")履约已确认",
		      "color":"#FF0000"		  		
		  	},
		    "keyword1": {
		      "value":Id,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":moment(creatTime).format('YYYY-MM-DD HH:mm'),
		      "color":"#173177"
		    },
		    "keyword3": {
		      "value":rescompName,
		      "color":"#173177"
		    },
		    "keyword4": {
		      "value":currName+depo,
		      "color":"#173177"
		    },		    
		    "remark": {
		      "value":"",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}

	if (stat==30&&type=='S'&&resChkFin==1) {
		params = {
		  "touser": openid,
		  "template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=servDisp&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"供服务方对带服务保函的订单(保函号"+Id+")履约已确认",
		      "color":"#FF0000"
		  	},
		    "keyword1": {
		      "value":Id,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":moment(creatTime).format('YYYY-MM-DD HH:mm'),
		      "color":"#173177"
		    },
		    "keyword3": {
		      "value":rescompName,
		      "color":"#173177"
		    },
		    "keyword4": {
		      "value":currName+depo,
		      "color":"#173177"
		    },		    
		    "remark": {
		      "value":"",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}

	if (stat==30&&type=='F'&&resChkFin==1) {
		params = {
		  "touser": openid,
		  "template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=servDisp&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"供服务方对带服务保函的订单(保函号"+Id+")履约已确认",
		      "color":"#FF0000"
		  	},
		    "keyword1": {
		      "value":Id,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":moment(creatTime).format('YYYY-MM-DD HH:mm'),
		      "color":"#173177"
		    },
		    "keyword3": {
		      "value":rescompName,
		      "color":"#173177"
		    },
		    "keyword4": {
		      "value":currName+depo,
		      "color":"#173177"
		    },		    
		    "remark": {
		      "value":"",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}

	if (stat==30&&type=='S'&&reqChkFin==2) {
		params = {
		  "touser": openid,
		  "template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=servDisp&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"求服务方对带服务保函的订单(保函号"+Id+")履约提出异议",
		      "color":"#FF0000"		  		
		  	},
		    "keyword1": {
		      "value":Id,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":moment(creatTime).format('YYYY-MM-DD HH:mm'),
		      "color":"#173177"
		    },
		    "keyword3": {
		      "value":rescompName,
		      "color":"#173177"
		    },
		    "keyword4": {
		      "value":currName+depo,
		      "color":"#173177"
		    },		    
		    "remark": {
		      "value":"",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}	

	if (stat==30&&type=='F'&&reqChkFin==2) {
		params = {
		  "touser": openid,
		  "template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=servDisp&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"求服务方对带服务保函的订单(保函号"+Id+")履约提出异议",
		      "color":"#FF0000"		  		
		  	},
		    "keyword1": {
		      "value":Id,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":moment(creatTime).format('YYYY-MM-DD HH:mm'),
		      "color":"#173177"
		    },
		    "keyword3": {
		      "value":rescompName,
		      "color":"#173177"
		    },
		    "keyword4": {
		      "value":currName+depo,
		      "color":"#173177"
		    },		    
		    "remark": {
		      "value":"",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}

	if (stat==30&&type=='S'&&resChkFin==2) {
		params = {
		  "touser": openid,
		  "template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=servDisp&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"供服务方对带服务保函的订单(保函号"+Id+")提出异议",
		      "color":"#FF0000"
		  	},
		    "keyword1": {
		      "value":Id,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":moment(creatTime).format('YYYY-MM-DD HH:mm'),
		      "color":"#173177"
		    },
		    "keyword3": {
		      "value":rescompName,
		      "color":"#173177"
		    },
		    "keyword4": {
		      "value":currName+depo,
		      "color":"#173177"
		    },		    
		    "remark": {
		      "value":"",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}

	if (stat==30&&type=='F'&&resChkFin==2) {
		params = {
		  "touser": openid,
		  "template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=servDisp&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"供服务方对带服务保函的订单(保函号"+Id+")提出异议",
		      "color":"#FF0000"
		  	},
		    "keyword1": {
		      "value":Id,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":moment(creatTime).format('YYYY-MM-DD HH:mm'),
		      "color":"#173177"
		    },
		    "keyword3": {
		      "value":rescompName,
		      "color":"#173177"
		    },
		    "keyword4": {
		      "value":currName+depo,
		      "color":"#173177"
		    },		    
		    "remark": {
		      "value":"",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}
	
	console.log('params='+JSON.stringify(params));
	var content=JSON.stringify(params);
  var options = {
		header:'Content-Type:application/x-www-form-urlencoded',
    method: 'post',
    url: 'https://api.weixin.qq.com/cgi-bin/message/template/send?access_token='+accesstoken,
    body:JSON.stringify(params)
  }; 

  
  request(options, function (err, resp, body) {
    callback(err,resp,body)
  })  
};

var transporter = nodemailer.createTransport({
  host: 'smtp.mxhichina.com',
  port: 465,
  secure: true,
  auth: {
    user: 'wmbb@wumaobang.com',
    pass: '73-Vk9ff'
  }
});

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, msg) {
      if (result) {
        servDispModel.overdueDisp(function (err, resut) {
          servDispModel.controversy(function (err, result) {
            servDispModel.getServDispCount(msg.user, req.query.listType, req.query.serv, req.query.port, req.query.guarType, req.query.guarStat, function(err, resultCount) {
              if (!err) {
                servDispModel.getServDisps(req.query.rowCount, req.query.pageIndex, msg.user, req.query.listType,
                  req.query.serv, req.query.port, req.query.guarType, req.query.guarStat, function (err, result) {
                    res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' + resultCount[0].totalRows +
                      ',\"rowCount\":' + result.length + ',\"rows\":' + JSON.stringify(result) + '}');
                  });
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
              }
            });
          });
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //详情
  router.get('/:servDisp/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        servDispModel.overdueDisp(function (err, resut) {
          servDispModel.controversy(function (err, result) {
            servDispModel.getServDisp(req.params.servDisp, function(err, resDet) {
              if (!err) {
                res.end('{\"err\":false,\"errMsg\":\"\",\"servDisp\":' + JSON.stringify(resDet[0]) + '}');
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
              }
            });
          });
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //新建
  router.post('/', function (req, res) {
    var score,balance,resObj,accesstoken, user,Type,resCompAlia,rescompName,reqCompAlia,reqcompName,
    Openid,Id,currName,depo,stat,expiTime,busTime,creatTime,tmp,Touser,showname,platUser;
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
      if (result) {
      	platUser = 0;// msg.platUser;
        cabDepoModel.getcabResidual(req.body.userName, null, function(err,resResi){
          var allDepo = req.body.depo ? parseFloat(req.body.depo): 0;
          if (req.body.curr == 1){
            allDepo <= resResi[0].residual ? tmp = 1 : tmp = 0;
            balance = resResi[0].residual - allDepo;
            currName = '¥';
						resCompAlia = resResi[0].compAlia;
						rescompName = resResi[0].compName;
          }
          else {
            allDepo <= resResi[0].resiUsd ? tmp = 1 : tmp = 0;
            balance = resResi[0].resiUsd - allDepo;
            currName = '$';
						receCompAlia = resResi[0].compAlia;
						rececompName = resResi[0].compName;            
          }
          showname = req.body.showname;
          
          console.log('currName='+currName);
          console.log('allDepo='+allDepo);
          if(tmp){
            servDispModel.newServDisp(msg.user, req.body.serv, req.body.servOpti, req.body.port, req.body.curr, req.body.depo,
              req.body.reqTar, req.body.resTar, req.body.expiTime, req.body.lastShutTime, req.body.showname, req.body.label,
              req.body.delayhours, req.body.NonDep, req.body.sendTo, platUser, function(err, result) {
                if (result.affectedRows) {
                  Id =   result.insertId;
                  Touser = req.body.sendTo;
                  servDispModel.addDepoRes(msg.user, msg.comp, result.insertId, 0, 10, req.body.curr, 0 - allDepo, balance, '服务展示定金');
                  //res.end('{\"err\":false,\"errMsg\":\"\",\"servDisp\":' + result.insertId + '}');
								  perscoreModel.getperscorebyType('FW', function(err, resultscore) {
									if (resultscore.length) {
									  score = resultscore[0].score;
									  perscoreModel.newperscore(msg.user, 'FW', result.insertId, '服务展示', function(err, newresult) {
										if (!err) {
										  res.end('{"err":false,"errMsg":"","servDisp":' + result.insertId + ',"score":'+score+'}');
										} else {
									  		res.end('{"err":false,"errMsg":"","servDisp":' + result.insertId + ',"score":0}');
									    }
									  });
									} else {
									  	res.end('{"err":false,"errMsg":"","servDisp":' + result.insertId + ',"score":0}');
									   }
								  });
                  
                    userModel.getwxTokenByuser(msg.user, function (err, resultpayUser) {
								//console.log('resultpayUser='+JSON.stringify(resultpayUser));
			            if (resultpayUser.length>0) {
			            	if (resultpayUser[0].wxtoken!=''&&resultpayUser[0].wxtoken!=null) {
											accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
												if (!err) {
												  accesstoken = resultaccesstoken[0].access_token;
												  //console.log('accesstoken='+accesstoken);
												  Openid = resultpayUser[0].wxtoken;
												  console.log('Openid='+Openid);
												  //accesstoken, type, openid,Id,currName,depo,stat,certStat,expiTime,CompAlia,compName,creatTime,
												  SendtoWeChat(accesstoken,'S',Openid,Id,currName,allDepo,0,
												  resCompAlia,rescompName,0,reqCompAlia,reqcompName,0,creatTime,showname,'',function (err, resp, body) {
												        if(!err && body){
												          resObj = JSON.parse(body);
												          console.log(resObj);
												        }
										      		})
												} 
											});
			            	}								            	
			            }
		            });
		            
				    		if (Touser>0) {
	                	userModel.getwxTokenByuser(Touser, function (err, resultpayUser) {
										//console.log('resultpayUser='+JSON.stringify(resultpayUser));
				            if (resultpayUser.length>0) {
				            	if (resultpayUser[0].wxtoken!=''&&resultpayUser[0].wxtoken!=null) {
												accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
													if (!err) {
													  accesstoken = resultaccesstoken[0].access_token;
													  //console.log('accesstoken='+accesstoken);
													  Openid = resultpayUser[0].wxtoken;
													  console.log('Openid='+Openid);
													  
													  SendtoWeChat(accesstoken,'F',Openid,Id,currName,allDepo,0,
													  resCompAlia,rescompName,0,reqCompAlia,reqcompName,0,creatTime,showname,'',function (err, resp, body) {
											        if(!err && body){
											          resObj = JSON.parse(body);
											          console.log(resObj);
											        }
											      })
													} 
												});
				            	}								            	
				            }
				          });				          	
				    		}		            
              }
	            else {
	              res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
	            }
            });
          }
          else{
            res.end('{\"err\":true,\"errMsg\":\"余额不足。\"}');
          }
        })
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //购买
  router.put('/buy/:servDisp/', function (req, res) {
    var score,balance,resObj,accesstoken, user,Type,reqAlia,resAlia, reqcompName, rescompName, creatTime,
    Openid,Id,currName,depo,trdepo,stat,certStat,reqUser,resUser,showname;    
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
      if (result) {
      	console.log(0);
        cabDepoModel.getcabResidual(req.body.userName, null, function(err,resResi){
          servDispModel.getServDisp(req.params.servDisp, function(err, result) {
            var tmp = '';
	      		if (result[0].trcurr==1) {
	              currName = '¥';
	          } else {
	              currName = '$';
	          }
            if (result[0].curr == 1){
              result[0].depo <= resResi[0].residual ? tmp = 1 : tmp = 0;
              balance = resResi[0].residual - result[0].depo;
            }
            else {
              result[0].depo <= resResi[0].resiUsd ? tmp = 1 : tmp = 0;
              balance = resResi[0].resiUsd - result[0].depo;
            }
            reqUser = result[0].reqUser;
            resUser = result[0].resUser;
						resAlia = result[0].resAlia;
						reqAlia = resResi[0].compAlia;
						rescompName = result[0].rescompName;
						reqcompName = resResi[0].compName;
						stat = result[0].guarStat;
						depo = result[0].depo;
						trdepo = result[0].trdepo;
						Id =   result[0].servDisp;
						//reqUser = result[0].reqUser;
						resUser = result[0].resUser;
						creatTime = result[0].creatTime;

            if (req.body.NonDep == 1){
              servDispModel.buyServDisp(req.params.servDisp, msg.user, function(err, result2) {
                if (result2.affectedRows) {
                  //res.end('{\"err\":false,\"errMsg\":\"\",\"servDisp\":' + req.params.servDisp + '}');
                  perscoreModel.getperscorebyType('BFW', function(err, resultscore) {
                    if (resultscore.length) {
                      score = resultscore[0].score;
                      perscoreModel.newperscore(msg.user, 'BFW', req.params.servDisp, '购买服务', function(err, newresult) {
                        if (!err) {
                          res.end('{"err":false,"errMsg":"","servDisp":' + req.params.servDisp + ',"score":'+score+'}');
                        } else {
                          res.end('{"err":false,"errMsg":"","servDisp":' + req.params.servDisp + ',"score":0}');
                        }
                      });
                    } else {
                      res.end('{"err":false,"errMsg":"","servDisp":' + req.params.servDisp + ',"score":0}');
                    }
                  });
                  
                  
						          wmbbuserModel.getwxTokenByuser(msg.user, function (err, resultpayUser) {
												console.log('result='+JSON.stringify(resultpayUser));
						            if (resultpayUser.length>0) {				            	
						            	if (resultpayUser[0].wxtoken!=''&&resultpayUser[0].wxtoken!=null) {
														accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
															if (!err) {
															  accesstoken = resultaccesstoken[0].access_token;	
															  //console.log('accesstoken='+accesstoken);
															  Openid = resultpayUser[0].wxtoken;
															  //accesstoken,Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,CompAlia
															  SendtoWeChat(accesstoken,'F',Openid,Id,currName,trdepo,10,
															  resAlia,rescompName,0,reqAlia,reqcompName,0,creatTime,showname,'',function (err, resp, body) {
													        if(!err && body){
													          resObj = JSON.parse(body);
													          console.log(resObj);
													        }
													      })
															} 
														});								            		
						            	}								            	
						            }
						          });
						          
						          wmbbuserModel.getwxTokenByuser(result[0].resUser, function (err, resultpayUser) {
												console.log('result='+JSON.stringify(resultpayUser));
						            if (resultpayUser.length>0) {				            	
						            	if (resultpayUser[0].wxtoken!=''&&resultpayUser[0].wxtoken!=null) {
														accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
															if (!err) {
															  accesstoken = resultaccesstoken[0].access_token;	
															  //console.log('accesstoken='+accesstoken);
															  Openid = resultpayUser[0].wxtoken;
															  //accesstoken,Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,CompAlia
															  SendtoWeChat(accesstoken,'S',Openid,Id,currName,trdepo,10,
															  resAlia,rescompName,0,reqAlia,reqcompName,0,creatTime,showname,'',function (err, resp, body) {
													        if(!err && body){
													          resObj = JSON.parse(body);
													          console.log(resObj);
													        }
													      })
															} 
														});								            		
						            	}								            	
						            }
						          });                   
                }
                else {
                	console.log(true0);
                  res.end('{"err":true,"errMsg":"该服务不存在或被人购买。"}');
                }
              });
            }
            else if(tmp){
              servDispModel.buyServDisp(req.params.servDisp, msg.user, function(err, result2) {
                if (result2.affectedRows) {
                  servDispModel.addDepoRes(msg.user, msg.comp, req.params.servDisp, 0, 9, result[0].curr, 0 - result[0].depo, balance, '购买服务所需定金');
                  //res.end('{\"err\":false,\"errMsg\":\"\",\"servDisp\":' + req.params.servDisp + '}');
                  perscoreModel.getperscorebyType('BFW', function(err, resultscore) {
                    if (resultscore.length) {
                      score = resultscore[0].score;
                      perscoreModel.newperscore(msg.user, 'BFW', req.params.servDisp, '购买服务', function(err, newresult) {
                        if (!err) {
                          res.end('{"err":false,"errMsg":"","servDisp":' + req.params.servDisp + ',"score":'+score+'}');
                        } else {
                          res.end('{"err":false,"errMsg":"","servDisp":' + req.params.servDisp + ',"score":0}');
                        }
                      });
                      
                      
						          wmbbuserModel.getwxTokenByuser(msg.user, function (err, resultpayUser) {
												console.log('result='+JSON.stringify(resultpayUser));
						            if (resultpayUser.length>0) {				            	
						            	if (resultpayUser[0].wxtoken!=''&&resultpayUser[0].wxtoken!=null) {
														accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
															if (!err) {
															  accesstoken = resultaccesstoken[0].access_token;	
															  //console.log('accesstoken='+accesstoken);
															  Openid = resultpayUser[0].wxtoken;
															  //accesstoken,Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,CompAlia
															  SendtoWeChat(accesstoken,'F',Openid,Id,currName,trdepo,10,
															  resAlia,rescompName,0,reqAlia,reqcompName,0,creatTime,showname,'',function (err, resp, body) {
													        if(!err && body){
													          resObj = JSON.parse(body);
													          console.log(resObj);
													        }
													      })
															} 
														});								            		
						            	}								            	
						            }
						          });
						          
						          wmbbuserModel.getwxTokenByuser(result[0].resUser, function (err, resultpayUser) {
												console.log('result='+JSON.stringify(resultpayUser));
						            if (resultpayUser.length>0) {				            	
						            	if (resultpayUser[0].wxtoken!=''&&resultpayUser[0].wxtoken!=null) {
														accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
															if (!err) {
															  accesstoken = resultaccesstoken[0].access_token;	
															  //console.log('accesstoken='+accesstoken);
															  Openid = resultpayUser[0].wxtoken;
															  //accesstoken,Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,CompAlia
															  SendtoWeChat(accesstoken,'S',Openid,Id,currName,trdepo,10,
															  resAlia,rescompName,0,reqAlia,reqcompName,0,creatTime,showname,'',function (err, resp, body) {
													        if(!err && body){
													          resObj = JSON.parse(body);
													          console.log(resObj);
													        }
													      })
															} 
														});								            		
						            	}								            	
						            }
						          });  
                    } else {
                      res.end('{"err":false,"errMsg":"","servDisp":' + req.params.servDisp + ',"score":0}');
                    }
                  });
                }
                else {
                	console.log(1);
                  res.end('{\"err\":true,\"errMsg\":\"该服务不存在或被人购买。\"}');
                }
              });
            }
            else{
            	console.log(2);
              res.end('{\"err\":true,\"errMsg\":\"余额不足。\"}');
            }
          });
        });
      }
      else {
      	console.log(3);
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //修改状态
  router.put('/chgStat/:servDisp/', function (req, res) {
  	var reqCompAlia,resCompAlia,reqcompName,rescompName,resUser,reqUser,currName,creatTime,Id,Openid,resObj,depo,accesstoken;
  	
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
    	Id = req.params.servDisp;
      if (result) {
        servDispModel.chkUser(req.params.servDisp, msg.user, msg.comp, function (err, resChk, chkMsg) {
        	if (chkMsg[0].trcurr==1) {
          	currName = '¥';
        	} else {
          	currName = '$';
        	} 
        	
    			depo = chkMsg[0].trdepo;
					reqCompAlia = chkMsg[0].reqCompAlia;
					resCompAlia = chkMsg[0].resCompAlia;
					reqcompName = chkMsg[0].reqcompName;
					rescompName = chkMsg[0].rescompName;
					resUser = chkMsg[0].resUser;
					reqUser = chkMsg[0].reqUser;
					creatTime = chkMsg[0].creatTime;
          if (resChk == 2 && req.body.guarStat == '60'){
            servDispModel.chgStat60(req.params.servDisp, function(err, resChg) {
              if (!err){
                servDispModel.addDepoRes(msg.user, msg.comp, req.params.servDisp, 0, 10, chkMsg[0].curr, chkMsg[0].depo, chkMsg[0].resbalance + chkMsg[0].depo, '服务展示取消，定金退还');
                userModel.getwxTokenByuser(resUser, function (err, resultpayUser) {
									console.log('resultpayUser='+JSON.stringify(resultpayUser));
			            if (resultpayUser.length>0) {									            	
			            	if (resultpayUser[0].wxtoken!=''&&resultpayUser[0].wxtoken!=null) {
											accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
												if (!err) {
												  accesstoken = resultaccesstoken[0].access_token;
												  //console.log('accesstoken='+accesstoken);
												  Openid = resultpayUser[0].wxtoken;
												  console.log('Openid='+Openid);
												  //accesstoken, type, openid,Id,currName,depo,stat,CompAlia,compName,creatTime,
												  SendtoWeChat(accesstoken,'S',Openid,Id,currName,depo,60,
												  resCompAlia,rescompName,0,reqCompAlia,reqcompName,0,creatTime,1,'',function (err, resp, body) {
										        if(!err && body){
										          resObj = JSON.parse(body);
										          console.log(resObj);
										        }
										      })
												}
											});
			            	}								            	
			            }
			          }); 
				          
			          userModel.getwxTokenByuser(reqUser, function (err, resultpayUser) {
									console.log('resultpayUser='+JSON.stringify(resultpayUser));
			            if (resultpayUser.length>0) {									            	
			            	if (resultpayUser[0].wxtoken!=''&&resultpayUser[0].wxtoken!=null) {
											accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
												if (!err) {
												  accesstoken = resultaccesstoken[0].access_token;
												  //console.log('accesstoken='+accesstoken);
												  Openid = resultpayUser[0].wxtoken;
												  console.log('Openid='+Openid);
												  //accesstoken, type, openid,Id,currName,depo,stat,CompAlia,compName,creatTime,
												  SendtoWeChat(accesstoken,'S',Openid,Id,currName,depo,60,
												  resCompAlia,rescompName,0,reqCompAlia,reqcompName,0,creatTime,1,'',function (err, resp, body) {
										        if(!err && body){
										          resObj = JSON.parse(body);
										          console.log(resObj);
										        }
										      })
												}
											});
			            	}								            	
			            }
			          });                 
                
                
                res.end('{"err":false,"errMsg":"","servDisp":' + req.params.servDisp + '}');
              }
              else {
                res.end('{"err":true,"errMsg":"'+ resChg +'"}');
              }
            })
          } else if (req.body.guarStat == '40') {
            servDispModel.chgStat40(req.params.servDisp, msg.user, function(err, resChg1) {
              if (!err){
                //servDispModel.addDepoRes(msg.user, msg.comp, req.params.servDisp, 0, 10, chkMsg[0].curr, chkMsg[0].depo, chkMsg[0].resbalance + chkMsg[0].depo, '服务展示取消，定金退还');
                
                userModel.getwxTokenByuser(resUser, function (err, resultpayUser) {
									console.log('resultpayUser='+JSON.stringify(resultpayUser));
			            if (resultpayUser.length>0) {									            	
			            	if (resultpayUser[0].wxtoken!=''&&resultpayUser[0].wxtoken!=null) {
											accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
												if (!err) {
												  accesstoken = resultaccesstoken[0].access_token;
												  //console.log('accesstoken='+accesstoken);
												  Openid = resultpayUser[0].wxtoken;
												  console.log('Openid='+Openid);
												  //accesstoken, type, openid,Id,currName,depo,stat,CompAlia,compName,creatTime,
												  SendtoWeChat(accesstoken,'S',Openid,Id,currName,depo,40,
												  resCompAlia,rescompName,0,reqCompAlia,reqcompName,0,creatTime,1,'',function (err, resp, body) {
										        if(!err && body){
										          resObj = JSON.parse(body);
										          console.log(resObj);
										        }
										      })
												}
											});
			            	}								            	
			            }
			          }); 
				          
			          userModel.getwxTokenByuser(reqUser, function (err, resultpayUser) {
									console.log('resultpayUser='+JSON.stringify(resultpayUser));
			            if (resultpayUser.length>0) {									            	
			            	if (resultpayUser[0].wxtoken!=''&&resultpayUser[0].wxtoken!=null) {
											accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
												if (!err) {
												  accesstoken = resultaccesstoken[0].access_token;
												  //console.log('accesstoken='+accesstoken);
												  Openid = resultpayUser[0].wxtoken;
												  console.log('Openid='+Openid);
												  //accesstoken, type, openid,Id,currName,depo,stat,CompAlia,compName,creatTime,
												  SendtoWeChat(accesstoken,'S',Openid,Id,currName,depo,40,
												  resCompAlia,rescompName,0,reqCompAlia,reqcompName,0,creatTime,1,'',function (err, resp, body) {
										        if(!err && body){
										          resObj = JSON.parse(body);
										          console.log(resObj);
										        }
										      })
												}
											});
			            	}								            	
			            }
			          });                 
                
                
                
                res.end('{"err":false,"errMsg":"","servDisp":' + req.params.servDisp + '}');
              }
              else {
                res.end('{"err":true,"errMsg":"'+ resChg1 +'"}');
              }
            })
          }
          else {
            res.end('{"err":true,"errMsg":"操作异常"}');
          }
        })
      }
      else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });

  //确认完成
  router.put('/chkFin/:servDisp/', function (req, res) {
  	var accesstoken,resObj,Openid,Id,currName,showname,chkFin,curr,depo,
  	resUser,resCompAlia,rescompName,reqUser,reqCompAlia,reqcompName,creatTime;
  	Id = req.params.servDisp;
  	chkFin = req.body.chkFin;
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
      if (result) {
        servDispModel.chkUser(req.params.servDisp, msg.user, msg.comp, function (err, resChk, chkMsg) {
        	curr = chkMsg[0].trcurr;
        	depo = chkMsg[0].trdepo;
        	resUser = chkMsg[0].resUser; 
        	resCompAlia = chkMsg[0].resCompAlia; 
					rescompName = chkMsg[0].rescompName;
					reqUser = chkMsg[0].reqUser;
					reqCompAlia = chkMsg[0].reqCompAlia; 
					reqcompName = chkMsg[0].reqcompName;
					creatTime = chkMsg[0].creatTime; 
				  if (chkMsg[0].trcurr==1) {
	          currName = '¥';
	        } else {
	          currName = '$';
	        }
          if (resChk == 2) {//确认操作方（供/发布）
            servDispModel.resFin(req.params.servDisp, req.body.chkFin, req.body.finDet, function(err, resFin) {
              if (!err){
                if (resFin) {
                  if (chkMsg[0].guarType == 1){
                    servDispModel.addDepoRes(msg.user, msg.comp, req.params.servDisp, chkMsg[0].cons, 8, chkMsg[0].curr, chkMsg[0].depo, chkMsg[0].resbalance+chkMsg[0].depo, '回复完成，定金退还');
                    servDispModel.addDepoRes(chkMsg[0].reqUser, chkMsg[0].reqComp, req.params.servDisp, chkMsg[0].resp, 7, chkMsg[0].curr, chkMsg[0].depo, chkMsg[0].reqbalance+chkMsg[0].depo, '咨询发起，定金退还');
                  }
                  if (chkMsg[0].guarType == 2){
                    servDispModel.addDepoRes(msg.user, msg.comp, req.params.servDisp, 0, 10, chkMsg[0].curr, chkMsg[0].depo, chkMsg[0].resbalance+chkMsg[0].depo, '展示服务发起，定金退还');
                    if (chkMsg[0].NonDep == 0){
                      servDispModel.addDepoRes(chkMsg[0].reqUser, chkMsg[0].reqComp, req.params.servDisp, 0, 9, chkMsg[0].curr, chkMsg[0].depo, chkMsg[0].reqbalance+chkMsg[0].depo, '购买服务完成，定金退还');
                    }
                  }
                }
                
			          wmbbuserModel.getwxTokenByuser(reqUser, function (err, resultpayUser) {
								console.log('result='+JSON.stringify(resultpayUser));
			            if (resultpayUser.length>0) {				            	
			            	if (resultpayUser[0].wxtoken!=''&&resultpayUser[0].wxtoken!=null) {
											accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
												if (!err) {
												  accesstoken = resultaccesstoken[0].access_token;	
												  //console.log('accesstoken='+accesstoken);
												  Openid = resultpayUser[0].wxtoken;
												  //accesstoken,Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,CompAlia
												  SendtoWeChat(accesstoken,'F',Openid,Id,currName,depo,30,
												  resCompAlia,rescompName,chkFin,reqCompAlia,reqcompName,0,creatTime,showname,'',function (err, resp, body) {
										        if(!err && body){
										          resObj = JSON.parse(body);
										          console.log(resObj);
										        }
										      })
												} 
											});								            		
			            	}
			            }
			          });       
			          
			          wmbbuserModel.getwxTokenByuser(resUser, function (err, resultpayUser) {
									console.log('result='+JSON.stringify(resultpayUser));
			            if (resultpayUser.length>0) {				            	
			            	if (resultpayUser[0].wxtoken!=''&&resultpayUser[0].wxtoken!=null) {
											accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
												if (!err) {
												  accesstoken = resultaccesstoken[0].access_token;	
												  //console.log('accesstoken='+accesstoken);
												  Openid = resultpayUser[0].wxtoken;
												  //accesstoken,Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,CompAlia
												  SendtoWeChat(accesstoken,'S',Openid,Id,currName,depo,30,
												  resCompAlia,rescompName,chkFin,reqCompAlia,reqcompName,0,creatTime,showname,'',function (err, resp, body) {
										        if(!err && body){
										          resObj = JSON.parse(body);
										          console.log(resObj);
										        }
										      })
												} 
											});								            		
			            	}								            	
			            }
			          });
                
                res.end('{\"err\":false,\"errMsg\":\"\",\"servDisp\":' + req.params.servDisp + '}');
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"'+ resFin +'\"}');
              }
            });
          }
          else if (resChk == 1) {//确认操作方（求/购买）
            servDispModel.reqFin(req.params.servDisp, req.body.chkFin, req.body.finDet, function(err, resFin) {
              if (!err){
                if (resFin) {
                  if (chkMsg[0].guarType == 1){
                    servDispModel.addDepoRes(chkMsg[0].resUser, chkMsg[0].resComp, req.params.servDisp, chkMsg[0].cons, 8, chkMsg[0].curr, chkMsg[0].depo,chkMsg[0].resbalance+chkMsg[0].depo, '回复完成，定金退还');
                    servDispModel.addDepoRes(msg.user, msg.comp, req.params.servDisp, chkMsg[0].resp, 7, chkMsg[0].curr, chkMsg[0].depo,chkMsg[0].reqbalance+chkMsg[0].depo, '咨询发起，定金退还');
                  }
                  if (chkMsg[0].guarType == 2){
                    servDispModel.addDepoRes(chkMsg[0].resUser, chkMsg[0].resComp, req.params.servDisp, 0, 10, chkMsg[0].curr, chkMsg[0].depo, chkMsg[0].resbalance+chkMsg[0].depo, '展示服务发起，定金退还');
                    if (chkMsg[0].NonDep == 0){
                      servDispModel.addDepoRes(msg.user, msg.comp, req.params.servDisp, 0, 9, chkMsg[0].curr, chkMsg[0].depo,chkMsg[0].reqbalance+chkMsg[0].depo, '购买服务完成，定金退还');
                    }
                  }
                }
                                           
			          wmbbuserModel.getwxTokenByuser(reqUser, function (err, resultpayUser) {
									console.log('result='+JSON.stringify(resultpayUser));
			            if (resultpayUser.length>0) {				            	
			            	if (resultpayUser[0].wxtoken!=''&&resultpayUser[0].wxtoken!=null) {
											accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
												if (!err) {
												  accesstoken = resultaccesstoken[0].access_token;	
												  //console.log('accesstoken='+accesstoken);
												  Openid = resultpayUser[0].wxtoken;
												  //accesstoken,Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,CompAlia
												  SendtoWeChat(accesstoken,'F',Openid,Id,currName,depo,30,
												  resCompAlia,rescompName,0,reqCompAlia,reqcompName,chkFin,creatTime,showname,'',function (err, resp, body) {
										        if(!err && body){
										          resObj = JSON.parse(body);
										          console.log(resObj);
										        }
										      })
												} 
											});								            		
			            	}
			            }
			          });       
			          
			          wmbbuserModel.getwxTokenByuser(resUser, function (err, resultpayUser) {
									console.log('result='+JSON.stringify(resultpayUser));
			            if (resultpayUser.length>0) {				            	
			            	if (resultpayUser[0].wxtoken!=''&&resultpayUser[0].wxtoken!=null) {
											accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
												if (!err) {
												  	accesstoken = resultaccesstoken[0].access_token;	
												  	//console.log('accesstoken='+accesstoken);
												  	Openid = resultpayUser[0].wxtoken;
												  	//accesstoken,Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,CompAlia
													  SendtoWeChat(accesstoken,'S',Openid,Id,currName,depo,30,
													  resCompAlia,rescompName,0,reqCompAlia,reqcompName,chkFin,creatTime,showname,'',function (err, resp, body) {
											        	if(!err && body){
											          		resObj = JSON.parse(body);
											          		console.log(resObj);
											        	}
											      })
												} 
											});								            		
			            	}								            	
			            }
			          });                
                res.end('{\"err\":false,\"errMsg\":\"\",\"servDisp\":' + req.params.servDisp + '}');
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"'+ resFin +'\"}');
              }
            });
          }
          else {
            res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
          }
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //添加备注
  router.put('/labe/:servDisp/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
      if (result) {
        servDispModel.chkUser(req.params.servDisp, msg.user, msg.comp, function (err, resChk, chkMsg) {
          if (resChk == 2) {//确认操作方（供/发布）
            servDispModel.resLabe(req.params.servDisp, req.body.labe, function(err, resLabe) {
              if (!err){
                res.end('{\"err\":false,\"errMsg\":\"\",\"servDisp\":' + req.params.servDisp + '}');
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"添加备注失败\"}');
              }
            });
          }
          else if (resChk == 1) {//确认操作方（求/购买）
            servDispModel.reqLabe(req.params.servDisp, req.body.labe, function(err, resLabe) {
              if (!err){
                res.end('{\"err\":false,\"errMsg\":\"\",\"servDisp\":' + req.params.servDisp + '}');
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"添加备注失败\"}');
              }
            });
          }
          else {
            res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
          }
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //上传文件
  router.put('/upFile/:servDisp/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
      if (result) {
        servDispModel.chkUser(req.params.servDisp, msg.user, msg.comp, function (err, resChk, chkMsg) {
          if (resChk == 2) {//确认操作方（供/发布）
            var resFile = path.join(__dirname, '../../../public/servDisp/res') + req.params.servDisp + path.extname(req.files.upFile.name);
            fs.rename(req.files.upFile.path, resFile, function(err) {
              resFile = '/servDisp/res' + req.params.servDisp + path.extname(req.files.upFile.name);
              servDispModel.resFile(req.params.servDisp, resFile, function(err, result) {
                if (result.affectedRows) {
                  res.end('{\"err\":false,\"errMsg\":\"\",\"servDisp\":' + req.params.servDisp + '}');
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                }
              });
            });
          }
          else if (resChk == 1) {//确认操作方（求/购买）
            var reqFile = path.join(__dirname, '../../../public/servDisp/req') + req.params.servDisp + path.extname(req.files.upFile.name);
            fs.rename(req.files.upFile.path, reqFile, function(err) {
              reqFile = '/servDisp/req' + req.params.servDisp + path.extname(req.files.upFile.name);
              servDispModel.reqFile(req.params.servDisp, reqFile, function(err, result) {
                if (result.affectedRows) {
                  res.end('{\"err\":false,\"errMsg\":\"\",\"servDisp\":' + req.params.servDisp + '}');
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                }
              });
            });
          }
          else {
            res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
          }
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });
};

