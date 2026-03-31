'use strict';

var fs = require('fs');
var path = require('path');
var userModel = require('../../../models/user.js');
var wmbbuserModel = require('../../../models/wmbbusers.js');
var WuMaoModel = require('../../../models/WuMao.js');
var blacklistModel = require('../../../models/blacklist.js');
var perscoreModel = require('../../../models/perscore.js');
var accesstokenModel = require('../../../models/accesstoken.js');
var nodemailer = require('nodemailer');
var request = require('request');
var moment = require('moment');

var wxApp = {
  AppID: 'wx073bc48322db1362',
  AppSecret: 'fa5f7d82c32a2b3e147968077da27434'
};
var state = 'Fh24fS2a3';


var SendtoWeChat = function (accesstoken, type, openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,
				CompAlia,compName,certStatLabe,recePaidTime, callback) {
	var params = {};
	console.log('stat='+stat);
	console.log('type='+type);
	var expiDateTime = moment(expiTime).format('YYYY-MM-DD');
	if (stat==50&&type=='S') {
		params = {
		  "touser": openid,
		  "template_id": "qau9HO7R26GdfOwWLKcPnoWNCuqLCB1GoSUSJIxZV98",
			"url": "http://www.wumaobang.com/weixin/?page=guar&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"等待"+CompAlia+"确认。",
		      "color":"#173177"		  		
		  	},
		    "keyword1": {
		      "value":"业务日期:"+moment(busTime).format('YYYY-MM')+"  付款期限:"+ moment(expiTime).format('YYYY-MM-DD hh:mm'),
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":"金额"+currName+depo+"  运单号"+billNum,
		      "color":"#173177"
		    },
		    "keyword3": {
		      "value":"未确定",
		      "color":"#173177"
		    },
		    "keyword4": {
		      "value":compName,
		      "color":"#173177"
		    },
		    "remark": {
		      "value":"如账单有误，可在客户确认之前删除取消",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}
	if (stat==50&&type=='F') {
		params = {
		  "touser": openid,
		  "template_id": "qau9HO7R26GdfOwWLKcPnoWNCuqLCB1GoSUSJIxZV98",
			"url": "http://www.wumaobang.com/weixin/?page=guar&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"您有一个来自"+CompAlia+"对账单,待确认金额。",
		      "color":"#173177"		  		
		  	},
		    "keyword1": {
		      "value":"业务日期:"+moment(busTime).format('YYYY-MM')+"  付款期限:"+ moment(expiTime).format('YYYY-MM-DD hh:mm'),
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":"金额"+currName+depo+"  运单号"+billNum,
		      "color":"#173177"
		    },
		    "keyword3": {
		      "value":"未确定",
		      "color":"#173177"
		    },
		    "keyword4": {
		      "value":compName,
		      "color":"#173177"
		    },
		    "remark": {
		      "value":"如对金额无异议，请接收。有异议，请拒绝。",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}
	if (stat==10&&type=='F'&&certStat==0) {
		params = {
		  "touser": openid,
		  "template_id": "0TCW8fqtVk_7E-v0XTaYRkWGnJib4bwu7aXpTVCDMmk",
			"url": "http://www.wumaobang.com/weixin/?page=guar&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"您已对"+CompAlia+"对账单（单号"+Id+"）金额进行确认",
		      "color":"#173177"		  		
		  	},
		    "keyword1": {
		      "value":billNum,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":currName+depo,
		      "color":"#173177"
		    },
		    "remark": {
		      "value":"点击详情查看详情，对商家是否履约进行确认",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}
	
	if (stat==10&&type=='S'&&certStat==0) {
		params = {
		  "touser": openid,
		  "template_id": "0TCW8fqtVk_7E-v0XTaYRkWGnJib4bwu7aXpTVCDMmk",
			"url": "http://www.wumaobang.com/weixin/?page=guar&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":CompAlia+"对您的对账单（单号"+Id+"）进行确认",
		      "color":"#173177"		  		
		  	},
		    "keyword1": {
		      "value":billNum,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":currName+depo,
		      "color":"#173177"
		    },
		    "remark": {
		      "value":"点击详情查看详情,等待客户确认您的履约 ",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}
	
	if (stat==10&&type=='S'&&certStat==1) {
		params = {
		  "touser": openid,
		  "template_id": "0TCW8fqtVk_7E-v0XTaYRkWGnJib4bwu7aXpTVCDMmk",
			"url": "http://www.wumaobang.com/weixin/?page=guar&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":CompAlia+"对您的对账单（单号"+Id+"）的履约进行确认",
		      "color":"#173177"		  		
		  	},
		    "keyword1": {
		      "value":billNum,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":currName+depo,
		      "color":"#173177"
		    },
		    "remark": {
		      "value":"为了客户的平台授信，请在收到款项后及时提交",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}	

	if (stat==10&&type=='F'&&certStat==1) {
		params = {
		  "touser": openid,
		  "template_id": "0TCW8fqtVk_7E-v0XTaYRkWGnJib4bwu7aXpTVCDMmk",
			"url": "http://www.wumaobang.com/weixin/?page=guar&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"您对"+CompAlia+"的对账单（单号"+Id+"）履约进行确认",
		      "color":"#173177"		  		
		  	},
		    "keyword1": {
		      "value":billNum,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":currName+depo,
		      "color":"#173177"
		    },
		    "remark": {
		      "value":"为了您的平台授信，请在对方履约后及时付款",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}

	if (stat==10&&type=='S'&&certStat==2) {
		params = {
		  "touser": openid,
		  "template_id": "0TCW8fqtVk_7E-v0XTaYRkWGnJib4bwu7aXpTVCDMmk",
			"url": "http://www.wumaobang.com/weixin/?page=guar&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":CompAlia+"对您的对账单（单号"+Id+"）的履约提出异议",
		      "color":"#173177"		  		
		  	},
		    "keyword1": {
		      "value":billNum,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":currName+depo,
		      "color":"#173177"
		    },
		    "remark": {
		      "value":certStatLabe,
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}	

	if (stat==10&&type=='F'&&certStat==2) {
		params = {
		  "touser": openid,
		  "template_id": "0TCW8fqtVk_7E-v0XTaYRkWGnJib4bwu7aXpTVCDMmk",
			"url": "http://www.wumaobang.com/weixin/?page=guar&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"您对"+CompAlia+"的对账单（单号"+Id+"）履约提出异议",
		      "color":"#173177"		  		
		  	},
		    "keyword1": {
		      "value":billNum,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":currName+depo,
		      "color":"#173177"
		    },
		    "remark": {
		      "value":certStatLabe,
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}

	if (stat==30&&type=='S') {
		params = {
		  "touser": openid,
		  "template_id": "rmHe7XiTAxNqrq_OEYoMmjhCXJCLPzy_VVfoU5EtlTo",
			"url": "http://www.wumaobang.com/weixin/?page=guar&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":"您对"+CompAlia+"的对账单（单号"+Id+"）款项收讫",
		      "color":"#173177"
		  	},
		    "keyword1": {
		      "value":currName+depo,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":compName,
		      "color":"#173177"
		    },
		    "keyword3": {
		      "value":moment(recePaidTime).format('YYYY-MM'),
		      "color":"#173177"
		    },	
		    "remark": {
		      "value":"欢迎下次光临",
		      "color":"#173177"		  		
		  	}
		  }
		};		
	}	

	if (stat==30&&type=='F') {
		params = {
		  "touser": openid,
		  "template_id": "rmHe7XiTAxNqrq_OEYoMmjhCXJCLPzy_VVfoU5EtlTo",
			"url": "http://www.wumaobang.com/weixin/?page=guar&keyID="+Id,
			"topcolor":"#FF0000",
		  "data":{
		  	"first": {
		      "value":CompAlia+"对您的对账单（单号"+Id+"）款项收讫",
		      "color":"#173177"
		  	},
		    "keyword1": {
		      "value":currName+depo,
		      "color":"#173177"
		    },
		    "keyword2": {
		      "value":billNum,
		      "color":"#173177"
		    },
		    "keyword3": {
		      "value":moment(recePaidTime).format('YYYY-MM'),
		      "color":"#173177"
		    },			    
		    "remark": {
		      "value":"欢迎下次光临",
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
	
	  var MIMEType = {
    "application/x-zip-compressed": "zip",
    "application/javascript": "js",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document":"docx",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":"xlsx",
    "application/pdf":"pdf",
    "text/css": "css",
    "text/plain": "txt",
    "text/html": "html",
    "text/xml": "xml",
    "image/jpeg": "jpeg",
    "image/png": "png",
    "image/gif": "gif",
    "image/svg+xml": "svg"
  };

  function datestr(){
    var date=new Date();
    //年
    var year=date.getFullYear();
    //月
    var month=date.getMonth()+1;
    //日
    var day=date.getDate();
    //时
    var hh=date.getHours();
    //分
    var mm=date.getMinutes();
    //秒
    var ss=date.getSeconds();
    var rq=year.toString()+month.toString()+day.toString()+hh.toString()+mm.toString()+ss.toString();
    return rq;
  }
	
  //详情
  router.get('/:trade/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        WuMaoModel.getTrade(req.params.trade, function(err, resultDet) {
          if (!err) {
            if(resultDet.length){
							res.end('{"err":false,"errMsg":"","trade":' + JSON.stringify(resultDet[0]) + '}');
            }
            else{
              res.end('{"err":false,"errMsg":"","trade":{}}');
            }
          }
          else {
            res.end('{"err":true,"errMsg":"操作异常。"}');
          }
        });
      }
      else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });









  //修改
  router.put('/:guar/', function (req, res) {
    //var score,user,currName,Openid,depo,accesstoken,resObj;
    var score,resObj,accesstoken, user,Type,receCompAlia,payCompAlia, rececompName, paycompName,
    Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,certStatLabe,recePaidTime;
    Id = req.params.guar;
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(err,check) {
      if (err) {
        var guar = '';
        var a = '';
        user = check.user;
        if (req.body.perfCert) {//履约证明
          if (req.body.confirms){
            guarModel.perfCertCon(req.body.userName, req.params.guar, function(err, result) {
              if (result.affectedRows) {
                res.end('{"err":false,"errMsg":"","guar":' + req.params.guar + '}');
              }
              else {
                res.end('{"err":true,"errMsg":"操作异常。"}');
              }
            });
          }
          else if (req.files.perfCertFile) {
            guar = path.join(__dirname, '../../../public/guar/perfCert') + req.params.guar + path.extname(req.files.perfCertFile.name);
            fs.rename(req.files.perfCertFile.path, guar, function(err) {
              guar = '/guar/perfCert' + req.params.guar + path.extname(req.files.perfCertFile.name);
              guarModel.perfCertLabe(req.body.userName, req.params.guar, guar, function(err, result) {
                if (result.affectedRows) {
                  res.end('{\"err\":false,\"errMsg\":\"\",\"guar\":' + req.params.guar + '}');
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                }
              });
            });
          }
        }
        else if (req.body.invoCopy) {//发票复印件
          if (req.body.confirms){
            guarModel.invoCopyCon(req.body.userName, req.params.guar, function(err, result) {
              if (result.affectedRows) {
                res.end('{\"err\":false,\"errMsg\":\"\",\"guar\":' + req.params.guar + '}');
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
              }
            });
          }
          else if (req.files.invoCopyFile) {
            guar = path.join(__dirname, '../../../public/guar/invoCopy') + req.params.guar + path.extname(req.files.invoCopyFile.name);
            fs.rename(req.files.invoCopyFile.path, guar, function(err) {
              guar = '/guar/invoCopy' + req.params.guar + path.extname(req.files.invoCopyFile.name);
              guarModel.invoCopyLabe(req.body.userName, req.params.guar, guar, function(err, result) {
                if (result.affectedRows) {
                  res.end('{\"err\":false,\"errMsg\":\"\",\"guar\":' + req.params.guar + '}');
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                }
              });
            });
          }
        }
        else if (req.body.payVouch) {//付款水单
          if (req.body.confirms){
            guarModel.payVouchCon(req.body.userName, req.params.guar, function(err, result) {
              if (result.affectedRows) {
                res.end('{"err":false,"errMsg":"","guar":' + req.params.guar + '}');
              }
              else {
                res.end('{"err":true,"errMsg":"操作异常。"}');
              }
            });
          }
          else if (req.files.payVouchFile) {
            guar = path.join(__dirname, '../../../public/guar/payVouch') + req.params.guar + path.extname(req.files.payVouchFile.name);
            fs.rename(req.files.payVouchFile.path, guar, function(err) {
              guar = '/guar/payVouch' + req.params.guar + path.extname(req.files.payVouchFile.name);
              guarModel.payVouchLabe(req.body.userName, req.params.guar, guar, function(err, result) {
                if (result.affectedRows) {
                  res.end('{"err":false,"errMsg":"","guar":' + req.params.guar + '}');
                }
                else {
                  res.end('{"err":true,"errMsg":"操作异常。"}');
                }
              });
            });
          }
        }
        else if (req.body.certConfirm) {//履约状态
          if (req.body.certStat){
            guarModel.certStatCon(req.body.userName, req.params.guar, req.body.certStat, function(err, result) {
              if (result.affectedRows) {
								if (req.body.certStat == 1) {
	              	guarModel.getGuarMail(req.params.guar, function(err, certStatCon){
	              		if (certStatCon[0].curr==1) {
	                      currName = '¥';
	                    } else {
	                      currName = '$';
	                    }
	                  billNum = certStatCon[0].billNum;
										expiTime = certStatCon[0].expiTime;
										busTime = certStatCon[0].busTime;
										depo = certStatCon[0].depo;
										receCompAlia = certStatCon[0].receCompAlia;
										payCompAlia = certStatCon[0].payCompAlia;
										rececompName = certStatCon[0].rececompName;
										paycompName = certStatCon[0].paycompName;
										stat = certStatCon[0].stat;
										certStat = req.body.certStat;
										certStatLabe = certStatCon[0].certStatLabe;
										recePaidTime = certStatCon[0].recePaidTime;
										console.log('certStatLabe1='+certStatLabe);
	              		wmbbuserModel.getwxTokenByuser(certStatCon[0].payUser, function (err, resultpayUser) {
											console.log('result='+JSON.stringify(resultpayUser));
					            if (resultpayUser.length>0) {				            	
					            	if (resultpayUser[0].wxtoken!=''&&resultpayUser[0].wxtoken!=null) {
													accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
														if (!err) {
														  accesstoken = resultaccesstoken[0].access_token;	
														  //console.log('accesstoken='+accesstoken);
														  Openid = resultpayUser[0].wxtoken;
														  SendtoWeChat(accesstoken,'F',Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,
														  receCompAlia,rececompName,certStatLabe,recePaidTime,function (err, resp, body) {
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
					          wmbbuserModel.getwxTokenByuser(certStatCon[0].receUser, function (err, resultreceUser) {
											console.log('result='+JSON.stringify(resultreceUser));
					            if (resultreceUser.length>0) {				            	
					            	if (resultreceUser[0].wxtoken!=''&&resultreceUser[0].wxtoken!=null) {
													accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
														if (!err) {
														  accesstoken = resultaccesstoken[0].access_token;	
														  //console.log('accesstoken='+accesstoken);
														  Openid = resultreceUser[0].wxtoken;
														  SendtoWeChat(accesstoken,'S',Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,
														  payCompAlia,paycompName,certStatLabe,recePaidTime,function (err, resp, body) {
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
	              	});									
								}

                res.end('{\"err\":false,\"errMsg\":\"\",\"guar\":' + req.params.guar + '}');
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
              }
            });
          }
          else {
            guarModel.certStatLabe(req.body.userName, req.params.guar, req.body.certStatLabe, function(err, result) {
              if (result.affectedRows) {
              	if (req.body.certStat == 2) {
	              	guarModel.getGuarMail(req.params.guar, function(err, certStatCon){
	              		if (certStatCon[0].curr==1) {
	                      currName = '¥';
	                    } else {
	                      currName = '$';
	                    }
	                  billNum = certStatCon[0].billNum;
										expiTime = certStatCon[0].expiTime;
										busTime = certStatCon[0].busTime;
										depo = certStatCon[0].depo;
										receCompAlia = certStatCon[0].receCompAlia;
										payCompAlia = certStatCon[0].payCompAlia;
										rececompName = certStatCon[0].rececompName;
										paycompName = certStatCon[0].paycompName;
										stat = certStatCon[0].stat;
										certStat = req.body.certStat;
										certStatLabe = certStatCon[0].certStatLabe;
										recePaidTime = certStatCon[0].recePaidTime;
	              		wmbbuserModel.getwxTokenByuser(certStatCon[0].payUser, function (err, resultpayUser) {
											console.log('result='+JSON.stringify(resultpayUser));
					            if (resultpayUser.length>0) {				            	
					            	if (resultpayUser[0].wxtoken!=''&&resultpayUser[0].wxtoken!=null) {
													accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
														if (!err) {
														  accesstoken = resultaccesstoken[0].access_token;	
														  //console.log('accesstoken='+accesstoken);
														  Openid = resultpayUser[0].wxtoken;
														  SendtoWeChat(accesstoken,'F',Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,
														  receCompAlia,rececompName,certStatLabe,recePaidTime,function (err, resp, body) {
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
					          wmbbuserModel.getwxTokenByuser(certStatCon[0].receUser, function (err, resultreceUser) {
											console.log('result='+JSON.stringify(resultreceUser));
					            if (resultreceUser.length>0) {				            	
					            	if (resultreceUser[0].wxtoken!=''&&resultreceUser[0].wxtoken!=null) {
													accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
														if (!err) {
														  accesstoken = resultaccesstoken[0].access_token;	
														  //console.log('accesstoken='+accesstoken);
														  Openid = resultreceUser[0].wxtoken;
														  SendtoWeChat(accesstoken,'S',Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,
														  payCompAlia,paycompName,certStatLabe,recePaidTime,function (err, resp, body) {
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
	              	});	              		
              	}
                res.end('{\"err\":false,\"errMsg\":\"\",\"guar\":' + req.params.guar + '}');
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
              }
            });
          }
        }
        else if (req.body.changeStat){
          guarModel.checkUser(req.body.userName, req.params.guar, function(err, resultMsg) {
            if (resultMsg.length > 0) {
              if (req.body.stat == 10){//接受，付款人
                if (resultMsg[0].payUser == resultMsg[0].user ||
                  (resultMsg[0].payComp == resultMsg[0].comp && resultMsg[0].comp > 0)){
                  if (resultMsg[0].expied == 1) {
                    a = 20;
                  }
                  else {
                    a = 10;
                  }
                  guarModel.getGuarCre(req.params.guar, function(err, resCre){
                    if (resCre.length > 0){
                      guarModel.getResi(resCre[0].guarCre, function(err, resultResi) {
                        if (resultResi[0].residual >= resultMsg[0].depo){
                          guarModel.chgStat(req.params.guar, a, function(err, result) {
                            if (result.affectedRows) {
                              guarModel.getGuarMail(req.params.guar, function(err, resUser){
                                if (resUser[0].curr==1) {
                                  currName = '¥';
                                } else {
                                  currName = '$';
                                }
                                billNum = resUser[0].billNum;
																expiTime = resUser[0].expiTime;
																busTime = resUser[0].busTime;
																depo = resUser[0].depo;
																receCompAlia = resUser[0].receCompAlia;
																payCompAlia = resUser[0].payCompAlia;
																rececompName = resUser[0].rececompName;
																paycompName = resUser[0].paycompName;
																stat = resUser[0].stat;
																certStat = req.body.certStat;
																certStatLabe = resUser[0].certStatLabe;
																recePaidTime = resUser[0].recePaidTime;
                                var mailOptions = {
                                  from: '物贸帮帮平台 <wmbb@wumaobang.com>',
                                  to: resUser[0].receAcco,
                                  subject: '保函通知',
                                  text: resUser[0].payCompAlia+'的'+resUser[0].payName+'接受了您的收付款信用保函号为'+
                                  req.params.guar+ '，押款金额为'+currName+resUser[0].depo+'的收付款信用保函。' +
                                  '如有问题，可联系平台客服， 客服QQ1:2970416623、客服QQ2:3194308662、客服QQ3:2594957848。手机(微信): 13505741577。' ,
                                  html: resUser[0].payCompAlia+'的'+resUser[0].payName+'接受了您的收付款信用保函号为'+
                                  req.params.guar+ '，押款金额为'+currName+resUser[0].depo+'的收付款信用保函。' +
                                  '<br>如有问题，可联系平台客服， 客服QQ1:2970416623、客服QQ2:3194308662、客服QQ3:2594957848。手机(微信): 13505741577。'
                                };
                                //transporter.sendMail(mailOptions);
                                
	                              wmbbuserModel.getwxTokenByuser(resUser[0].receUser, function (err, resultreceUser) {
																	console.log('result='+JSON.stringify(resultreceUser));
											            if (resultreceUser.length>0) {
											            	if (resultreceUser[0].wxtoken!=''&&resultreceUser[0].wxtoken!=null) {
																			accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
																				if (!err) {
																				  accesstoken = resultaccesstoken[0].access_token;
																				  //console.log('accesstoken='+accesstoken);
																				  Openid = resultreceUser[0].wxtoken;
																				  //accesstoken,Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,CompAlia
																				  SendtoWeChat(accesstoken,'S',Openid,Id,currName,depo,stat,0,billNum,expiTime,busTime,
																				  payCompAlia,paycompName,certStatLabe,recePaidTime,function (err, resp, body) {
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
											          
											          wmbbuserModel.getwxTokenByuser(resUser[0].payUser, function (err, resultpayUser) {
																	console.log('result='+JSON.stringify(resultpayUser));
											            if (resultpayUser.length>0) {				            	
											            	if (resultpayUser[0].wxtoken!=''&&resultpayUser[0].wxtoken!=null) {
																			accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
																				if (!err) {
																				  accesstoken = resultaccesstoken[0].access_token;	
																				  //console.log('accesstoken='+accesstoken);
																				  Openid = resultpayUser[0].wxtoken;
																				  //accesstoken,Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,CompAlia
																				  SendtoWeChat(accesstoken,'F',Openid,Id,currName,depo,stat,0,billNum,expiTime,busTime,
																				  receCompAlia,rececompName,certStatLabe,recePaidTime,function (err, resp, body) {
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
                              });

                              perscoreModel.getperscorebyType('F', function(err, resultscore) {
                                if (resultscore.length) {
                                  score = resultscore[0].score;
                                  perscoreModel.newperscore(user, 'F', req.params.guar, '收付款接受', function(err, newresult) {
                                    if (!err) {
                                      res.end('{"err":false,"errMsg":"","guar":' + req.params.guar + ',"score":'+score+'}');
                                    } else {
                                      res.end('{"err":false,"errMsg":"","guar":' + req.params.guar + ',"score":0}');
                                    }
                                  });
                                } else {
                                  res.end('{"err":false,"errMsg":"","guar":' + req.params.guar + ',"score":0}');
                                }
                              });
                              

                              //
                            }
                            else {
                              res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                            }
                          });
                        }
                        else {
                          res.end('{\"err\":true,\"errMsg\":\"您的信用余额不足或已过期。\"}');
                        }
                      });
                    }
                    else {
                      res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                    }
                  });
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                }
              }
              else if (req.body.stat == 60) {//取消、拒绝
                //取消，付款人
                if (resultMsg[0].payUser == resultMsg[0].user ||
                  (resultMsg[0].payComp == resultMsg[0].comp && resultMsg[0].comp > 0)){
                  guarModel.payCel(req.params.guar, function(err, result) {
                    if (result.affectedRows) {
                      if (resultMsg[0].receCel){
                        guarModel.chgStat(req.params.guar, 60, function(err, result) {
                          if (result.affectedRows) {
                            guarModel.getGuarMail(req.params.guar, function(err, resUser){
                              if (resUser[0].curr==1) {
                                currName = '¥'
                              } else {
                                currName = '$'
                              }
                              var mailOptions = {
                                from: '物贸帮帮平台 <wmbb@wumaobang.com>',
                                to: resUser[0].receAcco,
                                subject: '保函通知',
                                text: resUser[0].payCompAlia+'的'+resUser[0].payName+'已取消保函号为'+
                                req.params.guar+ '，押款金额为'+currName+resUser[0].depo+'的收付款信用保函，该条收付款信用保函已取消记录。' +
                                '如有问题，可联系平台客服手机(微信): 13505741577。' ,
                                html: resUser[0].payCompAlia+'的'+resUser[0].payName+'已取消保函号为'+
                                req.params.guar+ '，押款金额为'+currName+resUser[0].depo+'的收付款信用保函，该条收付款信用保函已取消记录。' +
                                '<br>如有问题，可联系平台客服手机(微信): 13505741577。'
                              };
                              //transporter.sendMail(mailOptions);
                            });
                            res.end('{\"err\":false,\"errMsg\":\"\",\"guar\":' + req.params.guar + '}');
                          }
                          else {
                            res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                          }
                        });
                      }
                      else {
                        guarModel.getGuarMail(req.params.guar, function(err, resUser){
                          if (resUser[0].curr==1) {
                            currName = '¥'
                          } else {
                            currName = '$'
                          }
                          var mailOptions = {
                            from: '物贸帮帮平台 <wmbb@wumaobang.com>',
                            to: resUser[0].receAcco,
                            subject: '保函通知',
                            text: resUser[0].payCompAlia+'的'+resUser[0].payName+'申请取消保函号为'+
                            req.params.guar+ '，押款金额为'+currName+resUser[0].depo+'的收付款信用保函，等待您的确认。' +
                            '如有问题，可联系平台客服手机(微信): 13505741577。' ,
                            html: resUser[0].payCompAlia+'的'+resUser[0].payName+'申请取消保函号为'+
                            req.params.guar+ '，押款金额为'+currName+resUser[0].depo+'的收付款信用保函，等待您的确认。' +
                            '<br>如有问题，可联系平台客服手机(微信): 13505741577。'
                          };
                          transporter.sendMail(mailOptions);
                          
                         
                          
                        });
                        res.end('{\"err\":false,\"errMsg\":\"\",\"guar\":' + req.params.guar + '}');
                      }
                    }
                    else {
                      res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                    }
                  });
                }
                //取消，收款人
                else if (resultMsg[0].receUser == resultMsg[0].user ||
                  (resultMsg[0].receComp == resultMsg[0].comp && resultMsg[0].comp > 0)){
                  guarModel.receCel(req.params.guar, function(err, result) {
                    if (result.affectedRows) {
                      if (resultMsg[0].payCel){
                        guarModel.chgStat(req.params.guar, 60, function(err, result) {
                          if (result.affectedRows) {
                            guarModel.getGuarMail(req.params.guar, function(err, resUser){
                              if (resUser[0].curr==1) {
                                currName = '¥'
                              } else {
                                currName = '$'
                              }
                              var mailOptions = {
                                from: '界航平台 <wmbb@wumaobang.com>',
                                to: resUser[0].payAcco,
                                subject: '保函通知',
                                text: resUser[0].receCompAlia+'的'+resUser[0].receName+'已取消保函号为'+
                                req.params.guar+ '，押款金额为'+currName+resUser[0].depo+'的收付款信用保函，该条收付款信用保函已取消记录。' +
                                '如有问题，可联系平台客服手机(微信): 13505741577。' ,
                                html: resUser[0].receCompAlia+'的'+resUser[0].receName+'已取消保函号为'+
                                req.params.guar+ '，押款金额为'+currName+resUser[0].depo+'的收付款信用保函，该条收付款信用保函已取消记录。' +
                                '<br>如有问题，可联系平台客服手机(微信): 13505741577。'
                              };
                              transporter.sendMail(mailOptions);
                            });
                            res.end('{\"err\":false,\"errMsg\":\"\",\"guar\":' + req.params.guar + '}');
                          }
                          else {
                            res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                          }
                        });
                      }
                      else {
                        guarModel.getGuarMail(req.params.guar, function(err, resUser){
                          if (resUser[0].curr==1) {
                            currName = '¥'
                          } else {
                            currName = '$'
                          }
                          var mailOptions = {
                            from: '界航平台 <wmbb@wumaobang.com>',
                            to: resUser[0].payAcco,
                            subject: '保函通知',
                            text: resUser[0].receCompAlia+'的'+resUser[0].receName+'申请取消保函号为'+
                            req.params.guar+ '，押款金额为'+currName+resUser[0].depo+'的收付款信用保函，等待您的确认。' +
                            '如有问题，可联系平台客服手机(微信): 13505741577。' ,
                            html: resUser[0].receCompAlia+'的'+resUser[0].receName+'申请取消保函号为'+
                            req.params.guar+ '，押款金额为'+currName+resUser[0].depo+'的收付款信用保函，等待您的确认。' +
                            '<br>如有问题，可联系平台客服手机(微信): 13505741577。'
                          };
                          transporter.sendMail(mailOptions);
                        });
                        res.end('{\"err\":false,\"errMsg\":\"\",\"guar\":' + req.params.guar + '}');
                      }
                    }
                    else {
                      res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                    }
                  });
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                }
              }
              else if (req.body.stat == 30){//起讫、核销//                       需要核实代码正确
                if (resultMsg[0].payUser == resultMsg[0].user||resultMsg[0].receUser == resultMsg[0].user){
                  guarModel.recePaid(req.params.guar, function(err, result) {
                    if (result.affectedRows) {
                      guarModel.rmFromBlack(req.params.guar);
                      guarModel.getGuarMail(req.params.guar, function(err, resUser){
                        if (resUser[0].curr==1) {
                          currName = '¥'
                        } else {
                          currName = '$'
                        }
                        billNum = resUser[0].billNum;
												expiTime = resUser[0].expiTime;
												busTime = resUser[0].busTime;
												depo = resUser[0].depo;
												receCompAlia = resUser[0].receCompAlia;
												payCompAlia = resUser[0].payCompAlia;
												rececompName = resUser[0].rececompName;
												paycompName = resUser[0].paycompName;
												stat = resUser[0].stat;
												certStat = req.body.certStat;
												certStatLabe = resUser[0].certStatLabe;
												recePaidTime = resUser[0].recePaidTime;
                        var mailOptions = {
                          from: '界航平台 <wmbb@wumaobang.com>',
                          to: resUser[0].payAcco,
                          subject: '保函通知',
                          text: resUser[0].receCompAlia+'的'+resUser[0].receName+'已确认收到收付款信用保函号为'+
                          req.params.guar+ '，押款金额为'+currName+resUser[0].depo+'的款项。',
                          html: resUser[0].receCompAlia+'的'+resUser[0].receName+'已确认收到收付款信用保函号为'+
                          req.params.guar+ '，押款金额为'+currName+resUser[0].depo+'的款项。'
                        };
                        transporter.sendMail(mailOptions);
                                                
                        wmbbuserModel.getwxTokenByuser(resUser[0].receUser, function (err, resultreceUser) {
									            if (resultreceUser.length>0) {
									            	if (resultreceUser[0].wxtoken!=''&&resultreceUser[0].wxtoken!=null) {
																	accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
																		if (!err) {
																		  accesstoken = resultaccesstoken[0].access_token;
																		  //console.log('accesstoken='+accesstoken);
																		  Openid = resultreceUser[0].wxtoken;
																		  //accesstoken,Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,CompAlia
																		  SendtoWeChat(accesstoken,'S',Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,
																		  payCompAlia,paycompName,certStatLabe,recePaidTime,function (err, resp, body) {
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
									          
								          wmbbuserModel.getwxTokenByuser(resUser[0].payUser, function (err, resultpayUser) {
								            if (resultpayUser.length>0) {				            	
								            	if (resultpayUser[0].wxtoken!=''&&resultpayUser[0].wxtoken!=null) {
																accesstokenModel.getaccesstoken(function(err, resultaccesstoken){
																	if (!err) {
																	  accesstoken = resultaccesstoken[0].access_token;	
																	  //console.log('accesstoken='+accesstoken);
																	  Openid = resultpayUser[0].wxtoken;
																	  //accesstoken,Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,CompAlia
																	  SendtoWeChat(accesstoken,'F',Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,
																	  receCompAlia,rececompName,certStatLabe,recePaidTime,function (err, resp, body) {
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
                      });
                      res.end('{\"err\":false,\"errMsg\":\"\",\"guar\":' + req.params.guar + '}');
                    }
                    else {
                      res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                    }
                  });
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                }
              }

              else if (req.body.stat == 40){//第三方
                if ((resultMsg[0].receUser == resultMsg[0].user ||
                  (resultMsg[0].receComp == resultMsg[0].comp && resultMsg[0].comp > 0)) && resultMsg[0].stat != 40){
                  guarModel.chgStat(req.params.guar, 40, function(err, result) {
                    if (result.affectedRows) {
                      //guarModel.addToBlack(req.params.guar, resultMsg[0].payUser, resultMsg[0].payComp);
                      guarModel.getGuarMail(req.params.guar, function(err, resUser){
                        if (resUser[0].curr==1) {
                          currName = '¥'
                        } else {
                          currName = '$'
                        }
                        var mailOptions = {
                          from: '物贸帮帮平台 <wmbb@wumaobang.com>',
                          to: resUser[0].payAcco,
                          subject: '保函通知',
                          text: '由于收付款信用保函号'+req.params.guar+'，押款金额为'+currName+resUser[0].depo+'的款项，' +
                          '贵公司一直未予支付，请尽快支付款项。如有问题，可联系平台客服， ' +
                          '客服手机(微信): 13505741577。',
                          html: '由于收付款信用保函号'+req.params.guar+'，押款金额为'+currName+resUser[0].depo+'的款项，' +
                          '贵公司一直未予支付，请尽快支付款项。' +
                          '<br>如有问题，可联系平台客服， 客服手机(微信): 13505741577。'
                        };
                        transporter.sendMail(mailOptions);
                      });
                      res.end('{\"err\":false,\"errMsg\":\"\",\"guar\":' + req.params.guar + '}');
                    }
                    else {
                      res.end('{\"err\":true,\"errMsg\":\"超期后才能选择第三方支付。\"}');
                    }
                  });
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                }
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
              }
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
            }
          });
        }
        else if (req.body.receccto) {
          guarModel.receccto(req.params.guar, req.body.receccto, function (err, result) {
            if (!err) {
              res.end('{"err":false,"errMsg":""}');
            } else {
              res.end('{"err":true,"errMsg":"抄送失败"}');
            }
          });
        }
        else if (req.body.payccto) {
          guarModel.payccto(req.params.guar, req.body.payccto, function (err, result) {
            if (!err) {
              res.end('{"err":false,"errMsg":""}');
            } else {
              res.end('{"err":true,"errMsg":"抄送失败"}');
            }
          });
        }
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });




};


