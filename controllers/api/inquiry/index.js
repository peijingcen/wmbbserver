'use strict';

//var userModel = require('../../../models/user.js');
var userModel = require('../../../models/wmbbusers.js');
var inquiryModel = require('../../../models/inquiry.js');
var weixin = require('../../../models/weixin.js');

var SendInq = function(ID,wxtoken) {
		var resObj;
		console.log('SendInq');
		var	params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=inquiryPer&keyID="+ID,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": "有咨询信息更新",
					"color": "#173177"
				},
				"keyword1": {
					"value": "",
					"color": "#173177"
				},
				"keyword2": {
					"value": "",
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
		weixin.SendtoWeChat(params,function(err, resp, body) {
			if(!err && body) {
				resObj = JSON.parse(body);
				console.log(wxtoken);
				console.log(resObj);
				
			}
		})
};


module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
  	inquiryModel.getPerm(req.query.userName, function (err, Permresult) {
  		if (Permresult.length>0) {
		    inquiryModel.getinquiryCount(req.query.senduser, Permresult[0].ISC, function(err, resultCount) {
		      if (!err) {
		        inquiryModel.getinquirys(req.query.rowCount, req.query.pageIndex, req.query.senduser, Permresult[0].ISC, function(err, result) {
		          res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows +
		            ',"rowCount":' + result.length +
	              ',"ISF":' + Permresult[0].ISF +
	              ',"ISC":' + Permresult[0].ISC +			            
		            ',"rows":' + JSON.stringify(result) + '}');
		        });
		      }
		      else {
		        res.end('{"err":true,"errMsg":"操作异常。"}');
		      }
		    });		
  		}
  	});    	  	  	
  });

  //详情
  router.get('/:inquiry/', function(req, res) {
  	userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function (result) {
  		if (result) {
		    inquiryModel.getinquiry(req.params.inquiry, function(err, result) {
		      if (result.length) {
		        res.end('{"err":false,"errMsg":"","inquiry":' + JSON.stringify(result[0]) + '}');
		      }
		      else {
		        res.end('{"err":true,"errMsg":"询问不存在。"}');
		      }
		    }); 			
  		}
  	});  	  	  	
  });

  //新建
  router.post('/', function (req, res) {
  	userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function (result) {
  		if (result) {
		    inquiryModel.newinquiry(req.body.senduser, req.body.name, req.body.compAlia,  req.body.tel, req.body.title, req.body.message, function(err, result) {
		      res.end('{"err":false,"errMsg":"","inquiry":' + result.insertId + '}');
		    });  			
  		}
  	});
  });

  router.get('/Scan/Per24/', function(req, res) {
  	inquiryModel.getinquiryper24(req.query.ID, function(err, result) {
  		if (!err) {
				res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}'); 
			} else {
				res.end('{"err":true,"errMsg":"获取列表失败。"}');
			}
  	});
  });

  router.get('/Scan/Time/', function(req, res) {
  	inquiryModel.gettime(function(err, result) {
  		console.log('result='+JSON.stringify(result)) ;
  		console.log('inquiry='+result[0].inquiry);
  		 
  		if(result[0].inquiry>0&& ((result[0].morning>0&&result[0].morning<=3) || (result[0].afternoon>0&&result[0].afternoon<=3)) )
  		{
  			weixin.getAllOpenid(function(err, userresult){
						userresult.forEach(function (u) {  
					    console.log('u='+u.wxtoken);
					    SendInq(result[0].inquiry, u.wxtoken);
//						if (u.wxtoken=='otCoBt2d70j7nu_ry3Zs7Q-Doroo'||u.wxtoken=='otCoBt4azTGwIvuHISdIGDUtWj0Y'||u.wxtoken=='otCoBt2aY9A_Bq_ZNQTF-DsVxe_M') {
//							SendtoWeChat(u.wxtoken,'F',Id, 0,resCompAlia, rescompName, reqCompAlia, reqcompName, creatTime, VIPTypeName, str);
//						}  				
	  				});
  		  });	
  				
  			res.end('{"err":false,"errMsg":""}');
  		} else {
  			res.end('{"err":true,"errMsg":"1"}');
  		}  					
  	});
  });	




};